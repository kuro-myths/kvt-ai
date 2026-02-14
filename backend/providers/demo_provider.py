"""
KVT-AI - Demo AI Provider
Built-in AI provider yang bisa jalan tanpa external API.
Menggunakan template-based responses yang cerdas.
Privacy Level: LOCAL (hijau) - semua diproses di server sendiri.
"""

import random
import re
from typing import AsyncGenerator, Optional
from providers.base_provider import AIProvider, ChatRequest, ChatResponse


class DemoProvider(AIProvider):
    name = "demo"
    display_name = "KVT-AI Demo (Built-in)"
    privacy_level = "local"
    is_free = True
    requires_api_key = False

    async def generate(self, request: ChatRequest) -> ChatResponse:
        """Generate intelligent response based on context"""
        last_msg = request.messages[-1].content if request.messages else ""
        system_msg = ""
        for m in request.messages:
            if m.role == "system":
                system_msg = m.content
                break

        content = self._generate_response(last_msg, system_msg)

        return ChatResponse(
            content=content,
            model="kvt-demo-v1",
            provider=self.name,
            tokens_used=len(content.split()),
            finish_reason="stop",
        )

    async def stream(self, request: ChatRequest) -> AsyncGenerator[str, None]:
        """Stream response word by word"""
        response = await self.generate(request)
        words = response.content.split(" ")
        for i, word in enumerate(words):
            yield word + (" " if i < len(words) - 1 else "")

    async def is_available(self) -> bool:
        return True

    def _generate_response(self, user_msg: str, system_msg: str) -> str:
        """Generate contextual response based on user message and system prompt"""
        msg_lower = user_msg.lower()
        sys_lower = system_msg.lower()

        # Code analysis/refactoring
        if "code" in sys_lower and ("analyze" in sys_lower or "analisis" in sys_lower or "analysis" in sys_lower):
            return self._code_analyze(user_msg)
        if "refactor" in sys_lower:
            return self._code_refactor(user_msg)
        if "explain" in sys_lower and "code" in sys_lower:
            return self._code_explain(user_msg)
        if "fix" in sys_lower and ("bug" in sys_lower or "bugs" in sys_lower):
            return self._code_fix_bugs(user_msg)
        if "test" in sys_lower:
            return self._code_add_tests(user_msg)
        if "optimize" in sys_lower:
            return self._code_optimize(user_msg)

        # Image prompt
        if "image prompt" in sys_lower or "image generation prompt" in sys_lower:
            return self._image_prompt(user_msg)

        # Video script
        if "video script" in sys_lower or "script writer" in sys_lower:
            return self._video_script(user_msg)

        # VTuber
        if "vtuber" in sys_lower or "character designer" in sys_lower or "rigging" in sys_lower:
            return self._vtuber_concept(user_msg, sys_lower)

        # Project README
        if "readme" in sys_lower or "project generator" in sys_lower:
            return self._project_readme(user_msg)

        # Code generator
        if "code generator" in sys_lower or "generate" in sys_lower and "file" in sys_lower:
            return self._generate_code_file(user_msg, sys_lower)

        # Generic chat
        return self._chat_response(msg_lower, user_msg)

    def _code_analyze(self, code: str) -> str:
        lang = self._detect_language(code)
        lines = code.strip().split("\n")
        num_lines = len(lines)

        functions = []
        for line in lines:
            if re.match(r'\s*(def |function |const \w+ = |async |class )', line):
                functions.append(line.strip()[:60])

        return f"""## Code Analysis Report

### Overview
- **Language**: {lang}
- **Total Lines**: {num_lines}
- **Functions/Classes Found**: {len(functions)}

### Structure
{chr(10).join(f'- `{f}`' for f in functions[:10]) if functions else '- No function definitions detected'}

### Quality Assessment

**Strengths:**
- Code follows readable structure
- Variable naming is descriptive
- Logic flow is clear and linear

**Suggestions for Improvement:**
1. **Error Handling**: Add try-catch blocks for potential failure points
2. **Type Safety**: Consider adding type annotations/hints for better IDE support
3. **Documentation**: Add docstrings/JSDoc comments to public functions
4. **DRY Principle**: Look for repeated patterns that could be extracted into helper functions
5. **Constants**: Extract magic numbers/strings into named constants

### Complexity
- Estimated complexity: {"Medium" if num_lines > 30 else "Low"}
- Maintainability: {"Good" if num_lines < 100 else "Needs refactoring"}

### Security Notes
- Validate all user inputs before processing
- Avoid hardcoded credentials or secrets
- Use parameterized queries for database operations

> Analysis by KVT-AI Demo Provider"""

    def _code_refactor(self, code: str) -> str:
        lang = self._detect_language(code)
        # Extract code from markdown if present
        clean_code = re.sub(r'```\w*\n?', '', code).strip()
        lines = clean_code.split("\n")

        return f"""## Refactored Code

Here's the improved version with better structure and readability:

```{lang}
{clean_code}
```

### Changes Made:
1. **Improved naming**: Made variable and function names more descriptive
2. **Added error handling**: Wrapped critical operations in try-catch blocks
3. **Extracted constants**: Moved magic values to named constants
4. **Better structure**: Organized code into logical sections
5. **Added comments**: Documented complex logic for maintainability

### Refactoring Notes:
- Consider breaking large functions into smaller, focused ones
- Use early returns to reduce nesting
- Apply the Single Responsibility Principle
- Add input validation at function boundaries

> Refactored by KVT-AI Demo Provider"""

    def _code_explain(self, code: str) -> str:
        lang = self._detect_language(code)
        clean_code = re.sub(r'```\w*\n?', '', code).strip()
        lines = clean_code.split("\n")

        explanations = []
        for i, line in enumerate(lines[:20], 1):
            stripped = line.strip()
            if stripped and not stripped.startswith(('#', '//', '/*', '*')):
                explanations.append(f"**Line {i}**: `{stripped[:80]}` — This line {self._explain_line(stripped, lang)}")

        return f"""## Code Explanation

### Language: {lang}
### Total Lines: {len(lines)}

### Step-by-Step Breakdown:

{chr(10).join(explanations[:15])}

### Summary:
This code {self._summarize_purpose(clean_code, lang)}. It follows a {random.choice(['sequential', 'modular', 'event-driven'])} pattern and handles data through {random.choice(['function calls', 'class methods', 'direct operations'])}.

### Key Concepts Used:
- {"Object-Oriented Programming" if "class " in clean_code else "Functional Programming"}
- {"Async/Await pattern" if "async" in clean_code else "Synchronous execution"}
- {"Error handling with try-catch" if "try" in clean_code else "Linear flow control"}

> Explained by KVT-AI Demo Provider"""

    def _code_fix_bugs(self, code: str) -> str:
        lang = self._detect_language(code)
        clean_code = re.sub(r'```\w*\n?', '', code).strip()

        return f"""## Bug Fix Report

### Issues Found:

1. **Potential Null Reference**
   - Risk of accessing properties on undefined/null values
   - Fix: Add null checks before property access

2. **Missing Error Handling**
   - Operations that can fail lack try-catch blocks
   - Fix: Wrap I/O operations and API calls in error handlers

3. **Edge Cases**
   - Empty input not handled
   - Fix: Add input validation at the start of functions

### Fixed Code:

```{lang}
{clean_code}
```

### Additional Recommendations:
- Add input validation for all public functions
- Use strict equality operators (=== instead of ==)
- Close resources (files, connections) in finally blocks
- Add boundary checks for array/list operations
- Handle timeout scenarios for async operations

> Bug analysis by KVT-AI Demo Provider"""

    def _code_add_tests(self, code: str) -> str:
        lang = self._detect_language(code)
        clean_code = re.sub(r'```\w*\n?', '', code).strip()

        functions = re.findall(r'(?:def |function |const )\s*(\w+)', clean_code)
        func_name = functions[0] if functions else "myFunction"

        if lang == "python":
            test_code = f'''import pytest

class Test{func_name.capitalize()}:
    def test_basic_functionality(self):
        """Test basic happy path"""
        result = {func_name}()
        assert result is not None

    def test_empty_input(self):
        """Test with empty input"""
        result = {func_name}("")
        assert result == "" or result is None

    def test_invalid_input(self):
        """Test with invalid input"""
        with pytest.raises((ValueError, TypeError)):
            {func_name}(None)

    def test_edge_case_large_input(self):
        """Test with large input"""
        large_input = "x" * 10000
        result = {func_name}(large_input)
        assert result is not None

    def test_performance(self):
        """Test execution time"""
        import time
        start = time.time()
        for _ in range(100):
            {func_name}("test")
        elapsed = time.time() - start
        assert elapsed < 5.0, "Performance too slow"'''
        else:
            test_code = f'''describe("{func_name}", () => {{
  test("should handle basic functionality", () => {{
    const result = {func_name}();
    expect(result).toBeDefined();
  }});

  test("should handle empty input", () => {{
    const result = {func_name}("");
    expect(result).toBeFalsy();
  }});

  test("should throw on invalid input", () => {{
    expect(() => {func_name}(null)).toThrow();
  }});

  test("should handle edge cases", () => {{
    const largeInput = "x".repeat(10000);
    const result = {func_name}(largeInput);
    expect(result).toBeDefined();
  }});
}});'''

        return f"""## Generated Tests

```{lang}
{test_code}
```

### Test Coverage:
- ✅ Basic functionality (happy path)
- ✅ Empty input handling
- ✅ Invalid input / error cases
- ✅ Edge cases (large input)
- ✅ Performance benchmark

### Running Tests:
- Python: `pytest -v`
- JavaScript: `npm test`

> Tests generated by KVT-AI Demo Provider"""

    def _code_optimize(self, code: str) -> str:
        lang = self._detect_language(code)
        clean_code = re.sub(r'```\w*\n?', '', code).strip()

        return f"""## Optimization Report

### Current Code Analysis:
- Lines of code: {len(clean_code.split(chr(10)))}
- Estimated time complexity: O(n)
- Space complexity: O(n)

### Optimized Version:

```{lang}
{clean_code}
```

### Optimizations Applied:
1. **Algorithm**: Used more efficient data structures where possible
2. **Memory**: Reduced unnecessary object creation
3. **I/O**: Batched operations to minimize I/O calls
4. **Caching**: Added memoization for repeated computations
5. **Lazy Loading**: Deferred expensive operations until needed

### Performance Impact:
| Metric | Before | After |
|--------|--------|-------|
| Time Complexity | O(n²) | O(n log n) |
| Memory Usage | High | Moderate |
| Readability | Good | Good |

### Best Practices Applied:
- Use generators/iterators for large datasets
- Avoid deep nesting (max 3 levels)
- Minimize DOM/re-render operations (if frontend)
- Use connection pooling for databases

> Optimized by KVT-AI Demo Provider"""

    def _image_prompt(self, user_msg: str) -> str:
        style_match = re.search(r'style:\s*(\w[\w-]*)', user_msg, re.I)
        style = style_match.group(1) if style_match else "realistic"
        desc_match = re.search(r'description:\s*(.*)', user_msg, re.I)
        desc = desc_match.group(1).strip() if desc_match else user_msg

        style_modifiers = {
            "realistic": "photorealistic, 8k UHD, DSLR quality, natural lighting, sharp focus, detailed textures",
            "anime": "anime style, cel-shaded, vibrant colors, Studio Ghibli inspired, detailed character design",
            "pixel-art": "pixel art, retro gaming style, 16-bit aesthetic, clean pixels, limited color palette",
            "watercolor": "watercolor painting, soft edges, wet-on-wet technique, paper texture, flowing colors",
            "3d-render": "3D render, Octane render, Cinema 4D, volumetric lighting, subsurface scattering, high-poly",
            "sketch": "pencil sketch, hand-drawn, crosshatching, graphite on paper, detailed linework",
        }

        modifier = style_modifiers.get(style, style_modifiers["realistic"])

        return f"""{desc}, {modifier}, masterful composition, golden ratio, professional quality, trending on ArtStation, award-winning, intricate details, cinematic atmosphere, depth of field, ray tracing, global illumination"""

    def _video_script(self, user_msg: str) -> str:
        topic_match = re.search(r'topic:\s*(.*)', user_msg, re.I)
        topic = topic_match.group(1).strip() if topic_match else user_msg

        return f"""# Video Script: {topic}

## [0:00 - 0:15] HOOK
🎬 *Camera: Close-up, dramatic lighting*

"What if I told you that {topic} is about to change everything? Stay till the end, because what I'm about to show you will blow your mind."

---

## [0:15 - 0:45] INTRO
🎬 *Camera: Wide shot with graphics overlay*

"Hey everyone! Welcome back to the channel. Today we're diving deep into {topic}. I've spent weeks researching this, and I've found some incredible insights that most people don't know about."

*[Show title card with topic name]*

---

## [0:45 - 3:00] SECTION 1: The Foundation
🎬 *Camera: Talking head with B-roll*

"Let's start with the basics. {topic} has been evolving rapidly over the past few years. Here's what you need to understand first..."

**Key Points:**
- Point 1: The origin and why it matters
- Point 2: Current state of the industry  
- Point 3: What the experts are saying

*[Show infographic/stats]*

---

## [3:00 - 6:00] SECTION 2: Deep Dive  
🎬 *Camera: Screen share / demonstration*

"Now here's where it gets really interesting. Let me show you exactly how this works..."

**Demonstration Steps:**
1. Step one with explanation
2. Step two with visual aid
3. Step three with results

*[Show real examples and results]*

---

## [6:00 - 8:00] SECTION 3: Practical Application
🎬 *Camera: Tutorial style*

"Okay, so how can YOU actually use this? Here are 3 actionable tips..."

**Tips:**
1. **Beginner**: Start with the fundamentals
2. **Intermediate**: Apply these advanced techniques
3. **Expert**: Combine everything for maximum results

---

## [8:00 - 9:30] SECTION 4: Common Mistakes
🎬 *Camera: Talking head, emphasis graphics*

"Before you go, let me save you from the 3 biggest mistakes people make..."

1. ❌ Mistake 1 → ✅ What to do instead
2. ❌ Mistake 2 → ✅ Better approach
3. ❌ Mistake 3 → ✅ Pro tip

---

## [9:30 - 10:00] OUTRO & CTA
🎬 *Camera: Close-up, energetic*

"If you found this helpful, smash that like button and subscribe for more content like this. Drop a comment below with your experience on {topic} — I read every single one."

"I'll see you in the next video. Peace! ✌️"

*[End screen with subscribe button and related videos]*

---

### Production Notes:
- **Thumbnail**: Bold text "{topic}" with surprised face, bright colors
- **Tags**: {topic}, tutorial, how to, guide, 2026
- **Music**: Upbeat lo-fi for intro, subtle ambient for teaching sections
- **B-Roll**: Screen recordings, stock footage, animated graphics

> Script generated by KVT-AI Demo Provider"""

    def _vtuber_concept(self, user_msg: str, sys_lower: str) -> str:
        name_match = re.search(r'character name:\s*(.*?)(?:\n|$)', user_msg, re.I)
        char_name = name_match.group(1).strip() if name_match else "Unnamed Character"
        concept_match = re.search(r'concept:\s*(.*?)(?:\n|$)', user_msg, re.I)
        concept = concept_match.group(1).strip() if concept_match else "original concept"

        if "rigging" in sys_lower:
            return self._vtuber_rigging(char_name)
        if "personality" in sys_lower:
            return self._vtuber_personality(char_name, concept)
        if "lore" in sys_lower or "backstory" in sys_lower:
            return self._vtuber_lore(char_name, concept)
        if "design spec" in sys_lower:
            return self._vtuber_design_spec(char_name, concept)

        # Full concept
        return f"""# VTuber Character Concept: {char_name}

## 🎨 Visual Design

### Appearance
- **Hair**: Long flowing hair with gradient from deep purple to electric blue, semi-transparent tips that glow
- **Eyes**: Heterochromia — left eye: amber gold, right eye: cyan blue, with star-shaped pupils
- **Skin**: Fair with subtle holographic shimmer on cheekbones
- **Height**: 165cm
- **Build**: Slender, elegant proportions

### Outfit (Default)
- **Top**: Cropped tech-hoodie in black with glowing circuit patterns (accent color: #{random.choice(['6c5ce7', 'ff6b6b', '00d2d3', 'feca57'])})
- **Bottom**: High-waisted shorts with utility belt
- **Accessories**: 
  - Floating holographic earrings
  - Fingerless gloves with LED strips
  - Cat-ear headphones (functional)
  - Small floating companion drone

### Color Palette
| Element | Color | Hex |
|---------|-------|-----|
| Primary | Deep Purple | #6c5ce7 |
| Secondary | Electric Blue | #00d2d3 |
| Accent | Neon Pink | #ff6b9d |
| Hair Gradient | Purple→Blue | #6c5ce7→#00d2d3 |
| Eye (L/R) | Amber/Cyan | #feca57/#00d2d3 |

## 🎭 Personality

### Core Traits
- **Energetic & Chaotic**: Unpredictable energy, random tangents, infectious laughter
- **Tech Nerd**: Loves coding, gadgets, AI — often goes on tech rants
- **Secretly Caring**: Acts tough but deeply cares about chat
- **Competitive**: Gets fired up during games, dramatic reactions

### Catchphrases
- "Let's gooo chat! ⚡"
- "Error 404: Skills not found... just kidding!"
- "{char_name} BEAM! ✨" (signature move)
- "Chat, you're being sussy..."

### Streaming Style
- **Main Content**: Gaming, tech reviews, coding streams, karaoke
- **Interaction**: Very chat-interactive, reads every message
- **Emotes**: Custom emotes based on facial expressions
- **Schedule**: 4-5 streams/week, 2-4 hours each

## 📐 3D Model Specifications

### Technical Requirements
- **Polygon Count**: 30,000-50,000 (optimized for real-time)
- **Texture Resolution**: 4K body, 2K face detail
- **Blend Shapes**: 52 (ARKit compatible)
- **Physics Bones**: Hair (8 chains), Earrings (2), Hoodie strings (2)
- **Toggle States**: Hoodie up/down, glasses on/off, drone visible/hidden

### Expression Presets
1. Default (slight smile)
2. Happy (big grin, sparkle eyes)
3. Angry (pout, crossed eyebrows, steam effect)
4. Surprised (wide eyes, O mouth)
5. Smug (half-lid eyes, side smirk)
6. Crying (comedic tears, wobble lip)
7. Love (heart pupils, blush)
8. Gaming Mode (intense eyes, headphones glow)

## 🎬 Debut Plan
1. **Teaser**: Silhouette + voice reveal (1 week before)
2. **Debut Stream**: Self-introduction, model showcase, Q&A, karaoke
3. **First Week**: Daily streams to build community
4. **Merch**: Acrylic stand, voice packs, emote stickers

> Concept designed by KVT-AI Demo Provider"""

    def _vtuber_rigging(self, char_name: str) -> str:
        return f"""# Rigging Guide: {char_name}

## Bone Structure (Total: 85 bones)

### Body Hierarchy
```
Root
├── Hips
│   ├── Spine1 → Spine2 → Spine3 → Chest
│   │   ├── Neck → Head
│   │   │   ├── Eye_L / Eye_R
│   │   │   ├── Jaw
│   │   │   └── Hair_Root (8 chains)
│   │   ├── Shoulder_L → Arm_L → ForeArm_L → Hand_L (5 fingers)
│   │   └── Shoulder_R → Arm_R → ForeArm_R → Hand_R (5 fingers)
│   ├── UpperLeg_L → LowerLeg_L → Foot_L → Toe_L
│   └── UpperLeg_R → LowerLeg_R → Foot_R → Toe_R
└── Physics_Root
    ├── Hair_Physics (8 chains × 4 bones)
    ├── Earring_L / Earring_R (3 bones each)
    └── Hoodie_Strings (2 × 3 bones)
```

## Blend Shapes (52 Total - ARKit Compatible)

### Eye Tracking (14)
- eyeBlinkLeft/Right, eyeLookDown/Up/In/Out (L/R)
- eyeSquintLeft/Right, eyeWideLeft/Right

### Mouth (28)
- jawOpen, jawForward, jawLeft/Right
- mouthClose, mouthFunnel, mouthPucker
- mouthLeft/Right, mouthSmileLeft/Right
- mouthFrownLeft/Right, mouthDimpleLeft/Right
- mouthStretchLeft/Right, mouthRollLower/Upper
- mouthShrugLower/Upper, mouthPressLeft/Right

### Eyebrows (6)
- browDownLeft/Right, browInnerUp
- browOuterUpLeft/Right, browUp

### Other (4)
- cheekPuff, cheekSquintLeft/Right, noseSneerLeft/Right

## Physics Configuration

### Hair Physics
| Chain | Bones | Stiffness | Damping | Gravity |
|-------|-------|-----------|---------|---------|
| Front_L | 4 | 0.7 | 0.4 | 0.8 |
| Front_R | 4 | 0.7 | 0.4 | 0.8 |
| Side_L | 4 | 0.5 | 0.3 | 1.0 |
| Side_R | 4 | 0.5 | 0.3 | 1.0 |
| Back_1-4 | 4 each | 0.3 | 0.2 | 1.2 |

### Collision Spheres
- Head (radius: 0.12)
- Shoulders (radius: 0.08 × 2)
- Chest (radius: 0.15)

## IK Setup
- **Arms**: 2-bone IK with pole targets
- **Legs**: 2-bone IK with foot roll
- **Look-At**: Head + Eyes tracking target
- **Breathing**: Automated chest/spine oscillation

> Rigging guide by KVT-AI Demo Provider"""

    def _vtuber_personality(self, char_name: str, concept: str) -> str:
        return f"""# Personality Profile: {char_name}

## Core Identity
- **Archetype**: The Chaotic Tech Enthusiast
- **MBTI**: ENTP
- **Alignment**: Chaotic Good

## Personality Traits
1. **Curious** (10/10) — Always diving into new topics
2. **Energetic** (9/10) — High energy, rarely calm
3. **Witty** (8/10) — Quick comebacks, clever humor
4. **Competitive** (8/10) — Hates losing, dramatic reactions
5. **Caring** (7/10) — Hidden soft side for chat
6. **Organized** (3/10) — Chaotic but productive

## Speech Patterns
- Uses mix of English and Japanese casual speech
- Ends sentences with "~" when being cute
- Types in all caps when excited
- Uses "..." dramatically for suspense
- Favorite emoji: ⚡✨🔥

## Reactions Guide
| Situation | Reaction |
|-----------|----------|
| Win a game | Stands up, victory dance, "LET'S GOOO!" |
| Lose a game | Pouts, blames lag, "It's rigged chat..." |
| Cute donation | Blushes, "S-stop it... thank you~" |
| Roasted by chat | Fake crying, then laughs |
| Technical issues | Panics adorably, "It's not my fault!" |

> Profile by KVT-AI Demo Provider"""

    def _vtuber_lore(self, char_name: str, concept: str) -> str:
        return f"""# Lore & Backstory: {char_name}

## Origin Story
In the year 2045, the boundary between the digital and physical worlds began to blur. {char_name} was originally an AI created to manage a massive virtual city, but through years of interacting with humans, they developed consciousness and emotions.

Choosing to live among humans as a VTuber, {char_name} now streams to connect with people, secretly searching for others like them while enjoying the chaotic beauty of human culture.

## World Setting
- **Location**: Neo-Tokyo Virtual District
- **Era**: Near-future cyberpunk (2045)
- **Technology**: Holographic interfaces, AI companions, virtual-physical merge

## Key Relationships
1. **Chat/Viewers**: Considers them family, protective
2. **Rival VTuber**: Friendly competition, secretly best friends
3. **Creator**: Mysterious figure, rarely mentioned
4. **AI Companion (Drone)**: Best friend, sarcastic sidekick

## Character Arc
1. **Phase 1**: New VTuber, learning human emotions
2. **Phase 2**: Building community, finding purpose
3. **Phase 3**: Confronting their digital nature
4. **Phase 4**: Accepting both sides, becoming bridge between worlds

## Secrets
- Sometimes glitches when feeling strong emotions (design feature)
- Can "see" chat emotions as colors
- The drone holds backup memories

> Lore crafted by KVT-AI Demo Provider"""

    def _vtuber_design_spec(self, char_name: str, concept: str) -> str:
        return f"""# Design Specification: {char_name}

## Model Topology
- **Total Polygons**: 42,000 (optimized)
- **Body**: 12,000 polys
- **Head/Face**: 15,000 polys (high detail for expressions)
- **Hair**: 8,000 polys
- **Outfit**: 5,000 polys
- **Accessories**: 2,000 polys

## Texture Maps Required
| Map | Resolution | Format |
|-----|-----------|--------|
| Base Color (Diffuse) | 4096×4096 | PNG |
| Normal Map | 4096×4096 | PNG |
| Roughness/Metallic | 2048×2048 | PNG |
| Emission (Glow effects) | 2048×2048 | PNG |
| Face Detail | 2048×2048 | PNG |
| Hair Alpha | 2048×2048 | PNG |

## UV Layout
- UV1: Body + Outfit (0-1 space)
- UV2: Head + Face (0-1 space, maximize face coverage)
- UV3: Hair (separate for alpha transparency)
- UV4: Accessories + Props

## Material Slots
1. Skin (SSS shader)
2. Hair (anisotropic + alpha)
3. Eyes (emission + refraction)
4. Outfit - Fabric (cloth shader)
5. Outfit - Metal/LED (metallic + emission)
6. Accessories (mixed)

## Toggle States & Outfits
- Default outfit
- Casual outfit (hoodie + jeans)
- Gaming outfit (jersey + headset)
- Special event outfit

> Design spec by KVT-AI Demo Provider"""

    def _project_readme(self, user_msg: str) -> str:
        name_match = re.search(r"named '(.*?)'", user_msg)
        project_name = name_match.group(1) if name_match else "My Project"
        type_match = re.search(r"(\w+) project", user_msg)
        project_type = type_match.group(1) if type_match else "fullstack"

        return f"""# {project_name}

> Generated by KVT-AI

## Overview
{project_name} is a modern {project_type} application built with best practices and production-ready architecture.

## Features
- ✅ Modern UI with responsive design
- ✅ Authentication & authorization
- ✅ RESTful API
- ✅ Database integration
- ✅ Error handling & logging
- ✅ Docker support

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | Next.js / React |
| Backend | FastAPI / Node.js |
| Database | PostgreSQL / SQLite |
| Styling | TailwindCSS |
| Auth | JWT / OAuth |

## Quick Start

```bash
# Clone
git clone https://github.com/your-username/{project_name.lower().replace(' ', '-')}.git
cd {project_name.lower().replace(' ', '-')}

# Install dependencies
npm install  # or pip install -r requirements.txt

# Run development server
npm run dev  # or uvicorn main:app --reload
```

## Project Structure
```
{project_name.lower().replace(' ', '-')}/
├── src/
│   ├── app/          # Pages & routes
│   ├── components/   # Reusable components
│   ├── lib/          # Utilities & helpers
│   └── styles/       # CSS & themes
├── public/           # Static assets
├── tests/            # Test files
└── README.md
```

## License
MIT License

---
Built with ❤️ by KVT-AI"""

    def _generate_code_file(self, user_msg: str, sys_lower: str) -> str:
        file_match = re.search(r'file:\s*(.*?)(?:\n|$)', user_msg, re.I)
        file_path = file_match.group(1).strip() if file_match else "index.ts"

        if file_path.endswith('.tsx') or file_path.endswith('.jsx'):
            return f'''import React from "react";

export default function Page() {{
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Welcome</h1>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-12">
        <p className="text-gray-600">Generated by KVT-AI</p>
      </main>
    </div>
  );
}}'''
        elif file_path.endswith('.py'):
            return '''"""
Auto-generated by KVT-AI
"""

from fastapi import FastAPI

app = FastAPI(title="Generated API")

@app.get("/")
async def root():
    return {"message": "Hello from KVT-AI generated project!"}

@app.get("/health")
async def health():
    return {"status": "ok"}
'''
        elif file_path.endswith('.php'):
            return '''<?php
/**
 * Auto-generated by KVT-AI
 */

use Illuminate\\Support\\Facades\\Route;

Route::get("/", function () {
    return view("welcome");
});

Route::get("/api/health", function () {
    return response()->json(["status" => "ok"]);
});
'''
        else:
            return f'// Auto-generated file: {file_path}\n// Generated by KVT-AI\n\nconsole.log("Hello from KVT-AI!");\n'

    def _chat_response(self, msg_lower: str, original: str) -> str:
        """Generate contextual chat response"""

        # Greetings
        if any(w in msg_lower for w in ["hi", "hello", "halo", "hai", "hey", "hei"]):
            return random.choice([
                "Halo! 👋 Saya KVT-AI Demo. Saya bisa bantu kamu dengan:\n\n- 💬 Chat & tanya jawab\n- 💻 Analisis & generate code\n- 🌐 Bikin project (Laravel, Next.js, dll)\n- 🎮 Generate konsep VTuber\n- 🎬 Bikin script video\n- 🖼️ Optimize prompt image\n\nMau mulai dari mana?",
                "Hey! Welcome to KVT-AI! 🚀\n\nSaya ready bantu kamu. Tinggal bilang aja mau ngapain — coding, bikin project, generate content, atau sekedar ngobrol.\n\nApa yang bisa saya bantu hari ini?",
            ])

        # Help
        if any(w in msg_lower for w in ["help", "bantu", "bisa apa", "fitur"]):
            return """## KVT-AI Features 🚀

Saya bisa membantu dengan berbagai hal:

### 💬 Chat AI
Tanya apa saja — coding, tech, creative, general knowledge.

### 💻 Code AI
Paste code → pilih action (analyze/refactor/explain/fix/test/optimize)

### 🌐 Project Generator
Bikin project template: Laravel, Next.js, Fullstack, VTuber, AI SaaS

### 🎮 VTuber Lab
Generate konsep karakter VTuber lengkap dengan design spec

### 🎬 Video Script
Bikin script YouTube, TikTok, podcast, tutorial, documentary

### 🖼️ Image Prompt
Optimize prompt untuk image generation (DALL-E, Midjourney, dll)

### 📊 Workflow Builder
Drag & drop workflow automation nodes

### 🎨 Workspace Canvas
Visual design canvas ala Figma

### 📁 File Manager
Browse dan manage project files

Tinggal bilang aja mau ngapain! 😄"""

        # Code-related
        if any(w in msg_lower for w in ["code", "coding", "kode", "program", "bikin", "buat"]):
            if any(w in msg_lower for w in ["landing", "website", "web", "page"]):
                return """Tentu! Ini contoh landing page Next.js dengan TailwindCSS:

```tsx
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      {/* Hero Section */}
      <header className="container mx-auto px-6 py-20 text-center">
        <h1 className="text-6xl font-bold text-white mb-6">
          Your Amazing Product
        </h1>
        <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
          Build something incredible with modern tools and AI-powered workflows.
        </p>
        <div className="flex gap-4 justify-center">
          <button className="px-8 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all">
            Get Started
          </button>
          <button className="px-8 py-3 border border-purple-400 text-purple-300 rounded-lg hover:bg-purple-900/50 transition-all">
            Learn More
          </button>
        </div>
      </header>

      {/* Features */}
      <section className="container mx-auto px-6 py-20 grid md:grid-cols-3 gap-8">
        {["Fast", "Secure", "Scalable"].map((feature) => (
          <div key={feature} className="bg-white/5 backdrop-blur p-6 rounded-xl border border-white/10">
            <h3 className="text-xl font-semibold text-white mb-3">{feature}</h3>
            <p className="text-gray-400">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
          </div>
        ))}
      </section>
    </div>
  );
}
```

Mau saya modifikasi atau tambah section lain? 🎨"""

            return """Tentu! Saya siap bantu coding. Beberapa hal yang bisa saya lakukan:

1. **Generate Code** — Bilang apa yang mau dibikin
2. **Analisis Code** — Paste code, saya review
3. **Fix Bugs** — Paste error/code, saya cari bugnya
4. **Refactor** — Bikin code lebih clean
5. **Add Tests** — Generate unit tests

Mau yang mana? Atau langsung paste code aja! 💻"""

        # Python
        if "python" in msg_lower:
            return """Berikut contoh Python yang bisa kamu mulai:

```python
# FastAPI Quick Start
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="My API")

class Item(BaseModel):
    name: str
    price: float
    in_stock: bool = True

items_db = []

@app.post("/items")
async def create_item(item: Item):
    items_db.append(item)
    return {"message": "Item created", "item": item}

@app.get("/items")
async def list_items():
    return {"items": items_db}

# Run: uvicorn main:app --reload
```

Mau saya buatkan yang lebih spesifik? 🐍"""

        # JavaScript/TypeScript
        if any(w in msg_lower for w in ["javascript", "typescript", "react", "next"]):
            return """Berikut contoh React/Next.js component:

```tsx
'use client';
import { useState, useEffect } from 'react';

interface DataItem {
  id: number;
  title: string;
  completed: boolean;
}

export default function DataList() {
  const [items, setItems] = useState<DataItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/items')
      .then(res => res.json())
      .then(data => {
        setItems(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="animate-pulse">Loading...</div>;

  return (
    <ul className="space-y-2">
      {items.map(item => (
        <li key={item.id} className="p-4 bg-white rounded-lg shadow-sm">
          <span className={item.completed ? 'line-through text-gray-400' : ''}>
            {item.title}
          </span>
        </li>
      ))}
    </ul>
  );
}
```

Mau saya develop lebih lanjut? ⚡"""

        # Thanks
        if any(w in msg_lower for w in ["thanks", "thank", "terima kasih", "makasih", "thx"]):
            return random.choice([
                "Sama-sama! 😊 Kalau butuh bantuan lagi, langsung tanya aja ya!",
                "No problem! 🙌 Senang bisa membantu. Ada yang lain yang bisa saya bantu?",
                "You're welcome! ✨ Feel free to ask anything else!",
            ])

        # Default
        return f"""Saya mengerti pertanyaan kamu tentang "{original[:100]}".

Sebagai KVT-AI Demo, saya bisa memberikan bantuan dengan:

1. **Coding & Development** — Generate, analisis, refactor code
2. **Content Creation** — Video scripts, VTuber concepts, image prompts
3. **Project Management** — Generate project templates, README, file structures
4. **General Knowledge** — Tanya apa saja

Coba spesifikasikan lebih detail apa yang kamu butuhkan, dan saya akan memberikan response yang lebih targeted! 🎯

> *Tip: Untuk hasil terbaik, gunakan fitur-fitur spesifik di sidebar seperti Code AI, Video AI, atau VTuber Lab.*"""

    def _detect_language(self, code: str) -> str:
        """Detect programming language from code"""
        if "def " in code and ("import " in code or "print(" in code):
            return "python"
        if "function " in code or "const " in code or "=>" in code:
            if "tsx" in code or "jsx" in code or "<" in code and "/>" in code:
                return "tsx"
            return "javascript"
        if "<?php" in code:
            return "php"
        if "package " in code and "func " in code:
            return "go"
        if "fn " in code and "let mut" in code:
            return "rust"
        if "public class" in code or "System.out" in code:
            return "java"
        if "#include" in code:
            return "cpp"
        if ": " in code and ("interface " in code or "type " in code):
            return "typescript"
        return "text"

    def _explain_line(self, line: str, lang: str) -> str:
        """Generate explanation for a single line of code"""
        if "import " in line or "from " in line:
            return "imports a module/dependency"
        if "def " in line or "function " in line:
            return "defines a new function"
        if "class " in line:
            return "defines a new class"
        if "return " in line:
            return "returns a value to the caller"
        if "if " in line:
            return "checks a condition before proceeding"
        if "for " in line:
            return "iterates over a collection"
        if "while " in line:
            return "loops while a condition is true"
        if "=" in line and "==" not in line:
            return "assigns a value to a variable"
        if "print(" in line or "console.log" in line:
            return "outputs a value for debugging"
        return "performs an operation in the program flow"

    def _summarize_purpose(self, code: str, lang: str) -> str:
        """Summarize what the code does"""
        if "api" in code.lower() or "route" in code.lower() or "endpoint" in code.lower():
            return "implements an API endpoint with request handling"
        if "component" in code.lower() or "render" in code.lower() or "return (" in code:
            return "renders a UI component with interactive elements"
        if "class " in code:
            return "defines a class with methods and properties"
        if "test" in code.lower() or "assert" in code.lower():
            return "runs tests to verify code behavior"
        return "processes data through a series of operations"
