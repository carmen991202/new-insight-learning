from fastapi import FastAPI, Depends, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from typing import List, Optional

from .database import create_db_and_tables, get_session
from .models import Video, Transcript, Term, SentenceTerm
from .services import get_video_details, get_transcript_supadata, generate_summary, extract_terms, explain_term
from youtube_transcript_api.formatters import TextFormatter

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

@app.get("/videos", response_model=List[Video])
def get_videos(
    duration_min: Optional[int] = None,
    duration_max: Optional[int] = None,
    session: Session = Depends(get_session)
):
    query = select(Video)
    if duration_min:
        query = query.where(Video.duration >= duration_min * 60)
    if duration_max:
        query = query.where(Video.duration <= duration_max * 60)
    return session.exec(query).all()

@app.get("/videos/{video_id}", response_model=Video)
def get_video(video_id: int, session: Session = Depends(get_session)):
    video = session.get(Video, video_id)
    if not video:
        raise HTTPException(status_code=404, detail="Video not found")
    return video

@app.get("/videos/{video_id}/transcripts", response_model=List[Transcript])
def get_video_transcripts(video_id: int, session: Session = Depends(get_session)):
    # Eager load sentence_terms and their terms
    query = select(Transcript).where(Transcript.video_id == video_id)
    transcripts = session.exec(query).all()
    return transcripts

@app.get("/terms/{term_id}", response_model=Term)
def get_term(term_id: int, session: Session = Depends(get_session)):
    term = session.get(Term, term_id)
    if not term:
        raise HTTPException(status_code=404, detail="Term not found")
    return term

# Mock Ingestion Endpoint
@app.post("/ingest/mock")
def ingest_mock_data(session: Session = Depends(get_session)):
    # Check if mock video already exists
    mock_id = "dQw4w9WgXcQ"
    existing = session.exec(select(Video).where(Video.youtube_id == mock_id)).first()
    if existing:
        return {"status": "already_exists", "video_id": existing.id}

    # Create a mock video
    video = Video(
        title="Sample News: Ukraine Crisis",
        youtube_id=mock_id,  # Rick Roll for fun, but title implies serious news
        duration=180,  # 3 minutes
        summary="This video discusses the ongoing crisis in Ukraine and the international response."
    )
    session.add(video)
    session.commit()
    session.refresh(video)
    
    # Create terms
    term_nato = Term(
        term="NATO",
        type="ORGANIZATION",
        meaning="North Atlantic Treaty Organization",
        historical_background="Founded in 1949."
    )
    session.add(term_nato)
    session.commit()
    session.refresh(term_nato)

    # Create transcript
    t1 = Transcript(
        video_id=video.id,
        start_time=0.0,
        end_time=5.0,
        sentence="NATO announced new measures today."
    )
    session.add(t1)
    session.commit()
    session.refresh(t1)
    
    # Link term to transcript
    st = SentenceTerm(transcript_id=t1.id, term_id=term_nato.id)
    session.add(st)
    session.commit()
    
    return {"status": "success", "video_id": video.id}

# Real Ingestion Endpoint
@app.post("/ingest/youtube")
def ingest_youtube_video(
    payload: dict = Body(...),
    session: Session = Depends(get_session)
):
    """
    Ingest a YouTube video by ID or URL.
    Payload: {"youtube_id": "VIDEO_ID"}
    """
    youtube_id = payload.get("youtube_id")
    if not youtube_id:
        raise HTTPException(status_code=400, detail="Missing youtube_id")
        
    # Check if already exists
    existing = session.exec(select(Video).where(Video.youtube_id == youtube_id)).first()
    if existing:
        return {"status": "already_exists", "video_id": existing.id}
    
    # 1. Fetch Video Details
    details = get_video_details(youtube_id)
    if not details:
        raise HTTPException(status_code=404, detail="Video not found on YouTube")
        
    # 2. Fetch Transcript using Supadata
    try:
        transcript_list = get_transcript_supadata(youtube_id)
        if not transcript_list:
            raise HTTPException(status_code=400, detail="Transcript not available or empty from Supadata")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Transcript fetching failed: {str(e)}")
    
    # Format transcript for LLM
    formatter = TextFormatter()
    # Supadata format is slightly different sometimes, ensure it's compatible with TextFormatter
    # TextFormatter expects: [{'text': '...', 'start': 0.0, 'duration': 1.0}]
    try:
        full_text = formatter.format_transcript(transcript_list)
    except Exception:
        # Fallback manual formatting
        full_text = " ".join([item.get('text', '') for item in transcript_list])
    
    # 3. Generate Summary
    summary = generate_summary(full_text)
    
    # Save Video
    video = Video(
        title=details["title"],
        youtube_id=youtube_id,
        duration=details["duration"],
        summary=summary
    )
    session.add(video)
    session.commit()
    session.refresh(video)
    
    # 4. Extract Terms
    extracted_terms = extract_terms(full_text)
    
    # Process Terms (Deduplicate and Save)
    term_objects = {}  # term_str -> Term object
    for item in extracted_terms:
        term_str = item.get("term")
        if not term_str:
            continue
            
        # Check if term exists in DB
        existing_term = session.exec(select(Term).where(Term.term == term_str)).first()
        if existing_term:
            term_objects[term_str] = existing_term
        else:
            # Explain term
            explanation = explain_term(term_str, full_text[:500]) # Use context
            new_term = Term(
                term=term_str,
                type=item.get("type", "UNKNOWN"),
                meaning=explanation.get("meaning", ""),
                historical_background=explanation.get("historical_background", "")
            )
            session.add(new_term)
            session.commit()
            session.refresh(new_term)
            term_objects[term_str] = new_term

    # 5. Save Transcripts and Link Terms
    for t_item in transcript_list:
        # Supadata sometimes uses 'offset' instead of 'start'
        start_time = t_item.get('start', t_item.get('offset', 0.0))
        duration = t_item.get('duration', 0.0)
        
        transcript_entry = Transcript(
            video_id=video.id,
            start_time=start_time,
            end_time=start_time + duration,
            sentence=t_item.get('text', '')
        )
        session.add(transcript_entry)
        session.commit()
        session.refresh(transcript_entry)
        
        # Check for terms in this sentence
        sentence_lower = t_item['text'].lower()
        for term_str, term_obj in term_objects.items():
            if term_str.lower() in sentence_lower:
                # Link
                st = SentenceTerm(
                    transcript_id=transcript_entry.id,
                    term_id=term_obj.id
                )
                session.add(st)
                session.commit()
                
    return {"status": "success", "video_id": video.id}
