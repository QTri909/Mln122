# Virtual Classroom AI -- Implementation Plan

## Project

-   **Course:** MLN122 -- Kinh tế Chính trị Mác -- Lênin
-   **Topic:** Giá trị thặng dư
-   **Character:** Live2D Shizuku
-   **Architecture:** Next.js (Frontend only)

# 1. Overall Architecture

``` text
Landing
    │
    ▼
Virtual Classroom
    │
    ├───────────────┐
    │               │
    ▼               ▼
Lecture      AI Interaction
    │               │
    ├──────┬────────┤
    ▼      ▼        ▼
Quiz   Oral Exam   Q&A
```

Tất cả đều diễn ra trong **một Virtual Classroom**, không chuyển sang
trang khác.

------------------------------------------------------------------------

# 2. Tech Stack

-   Next.js
-   TailwindCSS
-   PixiJS
-   pixi-live2d-display
-   Gemini
-   Whisper
-   ElevenLabs

------------------------------------------------------------------------

# 3. Folder Structure

``` text
public/
    live2d/
        shizuku/
    slides/

src/
    components/
        Classroom/
        Live2DCanvas/
        Subtitle/
        LecturePanel/
        QuizPanel/
        OralPanel/

    data/
        lectures.json
        quizzes.json

    hooks/
    services/
```

------------------------------------------------------------------------

# 4. Pages

## Landing

-   Hero
-   Feature cards
-   AI Lecturer
-   Bắt đầu học
-   API Settings

------------------------------------------------------------------------

## Virtual Classroom Layout

``` text
┌──────────────────────────────────────────────┐
│ Header                                       │
├──────────────────────────────────────────────┤
│ Sidebar │ Slide │ Live2D                     │
│         │       │ Subtitle                   │
├──────────────────────────────────────────────┤
│ Bottom Toolbar                              │
├──────────────────────────────────────────────┤
│ Mode                                         │
└──────────────────────────────────────────────┘
```

------------------------------------------------------------------------

# 5. Learning Modes

## Lecture

Flow

    Slide
     ↓
    Read script
     ↓
    ElevenLabs
     ↓
    Lip Sync
     ↓
    Audio End
     ↓
    Next Slide

Nếu người dùng hỏi

    Pause
     ↓
    Record
     ↓
    Whisper
     ↓
    Gemini
     ↓
    ElevenLabs
     ↓
    Resume

------------------------------------------------------------------------

## Quiz

    Question
     ↓
    Choose Answer
     ↓
    Correct → Happy
    Wrong → Explain
     ↓
    Next Question

------------------------------------------------------------------------

## Oral Exam

    Question
     ↓
    Record
     ↓
    Whisper
     ↓
    Gemini Evaluate
     ↓
    Voice Feedback

------------------------------------------------------------------------

# 6. Live2D Motion Plan

## Cubism Motions

-   Idle
-   Greeting
-   Happy
-   Sad
-   Wave
-   Celebrate (optional)

------------------------------------------------------------------------

## Expressions

-   Normal
-   Smile
-   Thinking
-   Sad
-   Surprised

------------------------------------------------------------------------

# 7. Code-driven Animation

Không cần tạo motion cho các hành động dưới đây.

## Teaching

-   Head sway
-   Body sway
-   Eye movement

## Looking at Slide

-   EyeBallX
-   AngleX

## Listening

-   Head tilt
-   Slow blink

## Thinking

-   Head down
-   Eyes down
-   Slight body lean

## Talking

-   Lip Sync
-   Small head movement

## Explaining

-   Head left/right
-   Body sway

## Nod

-   Head up/down

## Shake Head

-   Head left/right

------------------------------------------------------------------------

# 8. Parameters to Control

-   ParamAngleX
-   ParamAngleY
-   ParamAngleZ
-   ParamBodyAngleX
-   ParamEyeBallX
-   ParamEyeBallY
-   ParamMouthOpenY
-   ParamMouthForm
-   ParamBrowLY
-   ParamBrowRY
-   ParamEyeLOpen
-   ParamEyeROpen

------------------------------------------------------------------------

# 9. Event Mapping

  Event             Animation
  ----------------- ---------------------
  Enter classroom   Greeting
  Idle              Idle
  AI speaking       Teaching + Lip Sync
  User speaking     Listening
  AI thinking       Thinking
  Quiz correct      Happy
  Quiz wrong        Sad
  AI explaining     Teaching
  End lesson        Wave

------------------------------------------------------------------------

# 10. Animation State Machine

``` text
                +---------+
                |  Idle   |
                +---------+
                     │
     ┌───────────────┼────────────────┐
     ▼               ▼                ▼
Teaching      Listening        Thinking
     │               │                │
     └──────┬────────┴────────┬───────┘
            ▼                 ▼
         Happy               Sad
            │
            ▼
           Wave
```

------------------------------------------------------------------------

# 11. Development Roadmap

## Phase 1

-   Landing
-   Classroom UI
-   Lecture / Quiz / Oral panels
-   Live2D integration
-   Slides

## Phase 2

-   ElevenLabs
-   Whisper
-   Gemini
-   Lip Sync

## Phase 3

-   Animation Controller
-   Motion & Expression
-   Subtitle sync
-   Progress tracking

------------------------------------------------------------------------

# Final Goal

Xây dựng một **Virtual Classroom** mô phỏng buổi học thật, trong đó
Shizuku đóng vai trò **AI Lecturer**. Người học có thể học bài, đặt câu
hỏi, làm trắc nghiệm và vấn đáp trong cùng một không gian học tập, với
Live2D phản ứng theo ngữ cảnh thông qua motion và điều khiển parameter
bằng code.
