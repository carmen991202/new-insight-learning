from typing import List, Optional
from datetime import datetime
from sqlmodel import Field, SQLModel, Relationship

class Video(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str
    youtube_id: str
    duration: int  # in seconds
    summary: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    transcripts: List["Transcript"] = Relationship(back_populates="video")

class Term(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    term: str
    type: str  # PERSON, ORGANIZATION, etc.
    meaning: str
    historical_background: str
    
    sentence_terms: List["SentenceTerm"] = Relationship(back_populates="term")

class Transcript(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    video_id: int = Field(foreign_key="video.id")
    start_time: float
    end_time: float
    sentence: str
    
    video: Video = Relationship(back_populates="transcripts")
    sentence_terms: List["SentenceTerm"] = Relationship(back_populates="transcript")

class SentenceTerm(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    transcript_id: int = Field(foreign_key="transcript.id")
    term_id: int = Field(foreign_key="term.id")
    
    transcript: Transcript = Relationship(back_populates="sentence_terms")
    term: Term = Relationship(back_populates="sentence_terms")
