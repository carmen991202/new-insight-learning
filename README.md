# News Insight Learning - Product Requirement Document (PRD)

## 1. Product Overview
**Name:** News Insight Learning  
**Slogan:** Learn Global News Through Short Videos  
**Core Concept:** Watch News → Understand What Happened → Understand Why  

### 1.1 Core Goals
*   **Problem:** News is fast and hard for non-native speakers; lacks context.
*   **Solution:** AI explains background, defines terms, translates summaries.
*   **User Path:** Watch -> Read Subtitles -> Click Keywords -> Understand Context.

### 1.2 Target Audience
1.  **English Learners:** Mid-to-high level, need background knowledge.
2.  **News Enthusiasts:** Want quick understanding of complex topics.
3.  **Students:** IR, Political Science, Journalism.

### 1.3 Content Sources
*   **Platform:** YouTube (Official Channels only).
*   **Channels:** BBC News, CNN, DW News, France 24, Bloomberg.
*   **Selection:** 0 < Duration <= 15 mins.

### 1.4 Features
*   **Home Page:**
    *   Filters: All, <2 min, 2-5 min, 5-15 min.
    *   Video List: Thumbnail, Title, Source, Duration.
*   **Video Learning Page:**
    *   YouTube Player.
    *   AI Summary (Chinese, <120 chars).
    *   Transcript (Time, EN, CN).
    *   Clickable Vocabulary (Person, Org, Country, Event, Political/Economic Terms).
    *   Popup: Meaning, News Context, Historical Background.

## 2. Technical Requirements

### 2.1 Database Schema (PostgreSQL recommended)
*   **videos:** id, title, youtube_id, duration, summary, created_at.
*   **transcripts:** id, video_id, start_time, end_time, sentence.
*   **terms:** id, term, type, meaning, historical_background.
*   **sentence_terms:** id, transcript_id, term_id.

### 2.2 AI Prompts
*   **Summary:** Generate Chinese summary (<120 chars).
*   **Vocabulary Extraction:** Extract max 15 terms (Person, Org, etc.).
*   **Term Explanation:** Meaning, News Context, Historical Background (<80 chars each).

## 3. UI/UX
*   **Style:** Minimalist, Notion/Apple style.
*   **Font:** Inter.
*   **Colors:** Blue (#2563EB) for clickable terms.
