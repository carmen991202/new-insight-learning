import os
import requests
from openai import OpenAI
from youtube_transcript_api import YouTubeTranscriptApi
from typing import List, Dict, Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configuration
YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY")
DASHSCOPE_API_KEY = os.getenv("DASHSCOPE_API_KEY")
SUPADATA_API_KEY = os.getenv("SUPADATA_API_KEY")

# Initialize OpenAI client for DashScope
client = OpenAI(
    api_key=DASHSCOPE_API_KEY,
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1"
)

def get_video_details(video_id: str) -> Optional[Dict]:
    """Fetch video details from YouTube Data API."""
    url = f"https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id={video_id}&key={YOUTUBE_API_KEY}"
    response = requests.get(url)
    data = response.json()
    
    if "items" not in data or not data["items"]:
        return None
        
    item = data["items"][0]
    snippet = item["snippet"]
    content_details = item["contentDetails"]
    
    # Parse duration (ISO 8601 format like PT1H2M10S)
    import isodate
    duration = isodate.parse_duration(content_details["duration"]).total_seconds()
    
    return {
        "youtube_id": video_id,
        "title": snippet["title"],
        "channel": snippet["channelTitle"],
        "duration": int(duration),
        "published_at": snippet["publishedAt"]
    }

def get_transcript_supadata(video_id: str) -> List[Dict]:
    """Fetch transcript using Supadata API."""
    url = f"https://api.supadata.ai/v1/youtube/transcript?videoId={video_id}"
    headers = {
        "x-api-key": SUPADATA_API_KEY
    }
    
    try:
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        data = response.json()
        
        # Supadata format: [{'text': '...', 'start': 0.0, 'duration': 1.0}, ...]
        # or sometimes nested. We need to extract the list of dicts.
        if "content" in data:
             return data["content"]
        elif isinstance(data, list):
             return data
        else:
             print(f"Unexpected Supadata response format: {data}")
             return []
             
    except Exception as e:
        print(f"Error fetching transcript via Supadata for {video_id}: {e}")
        if hasattr(e, 'response') and e.response is not None:
            print(f"Response: {e.response.text}")
        return []

def get_transcript(video_id: str) -> List[Dict]:
    """Fetch transcript using youtube-transcript-api."""
    try:
        transcript_list = YouTubeTranscriptApi.get_transcript(video_id)
        # Format: [{'text': '...', 'start': 0.0, 'duration': 1.0}, ...]
        return transcript_list
    except Exception as e:
        print(f"Error fetching transcript for {video_id}: {e}")
        return []

def generate_summary(transcript_text: str) -> str:
    """Generate Chinese summary using DashScope (Qwen)."""
    prompt = f"""
    你是一名国际新闻助手。
    请根据以下视频字幕生成一个中文摘要。
    
    要求：
    1. 字数 ≤120字
    2. 描述核心事件
    3. 不包含个人评论
    4. 语言简洁
    5. 面向学习者

    字幕内容：
    {transcript_text[:3000]} 
    """
    # Truncate to avoid token limit, though Qwen supports long context
    
    try:
        completion = client.chat.completions.create(
            model="qwen-plus",
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": prompt}
            ]
        )
        return completion.choices[0].message.content.strip()
    except Exception as e:
        print(f"Error generating summary: {e}")
        return "无法生成摘要。"

def extract_terms(transcript_text: str) -> List[Dict]:
    """Extract key terms using DashScope."""
    prompt = f"""
    从以下字幕中提取需要解释的词汇。
    
    只允许以下类别：
    PERSON (人物)
    ORGANIZATION (组织)
    COUNTRY (国家)
    LOCATION (地点)
    HISTORICAL_EVENT (历史事件)
    POLITICAL_TERM (政治术语)
    ECONOMIC_TERM (经济术语)
    
    限制：
    最多15个词。
    输出纯JSON格式，不要包含Markdown代码块。
    
    格式示例：
    {{
        "terms": [
            {{
                "term": "NATO",
                "type": "ORGANIZATION"
            }}
        ]
    }}

    字幕内容：
    {transcript_text[:3000]}
    """
    
    try:
        completion = client.chat.completions.create(
            model="qwen-plus",
            messages=[
                {"role": "system", "content": "You are a helpful assistant that outputs JSON."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        import json
        content = completion.choices[0].message.content
        return json.loads(content).get("terms", [])
    except Exception as e:
        print(f"Error extracting terms: {e}")
        return []

def explain_term(term: str, context: str) -> Dict:
    """Generate term explanation using DashScope."""
    prompt = f"""
    解释以下词汇，用于帮助英语学习者理解国际新闻。
    
    词汇：{term}
    上下文：{context}
    
    输出纯JSON格式，包含以下字段：
    1. meaning (基本解释，中文，≤80字)
    2. news_context (在新闻中的语境含义，中文，≤80字，可选)
    3. historical_background (历史背景，中文，≤80字，可选)
    
    格式示例：
    {{
        "term": "{term}",
        "meaning": "...",
        "news_context": "...",
        "historical_background": "..."
    }}
    """
    
    try:
        completion = client.chat.completions.create(
            model="qwen-plus",
            messages=[
                {"role": "system", "content": "You are a helpful assistant that outputs JSON."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        import json
        content = completion.choices[0].message.content
        return json.loads(content)
    except Exception as e:
        print(f"Error explaining term {term}: {e}")
        return {
            "term": term,
            "meaning": "暂无解释",
            "historical_background": ""
        }
