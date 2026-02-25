# Background Video Setup

## Student Dashboard Background Video

The Student Dashboard is configured to display a background video with a beautiful overlay effect.

### How to Add Your Video

1. **Add your video file** to this folder (`frontend/public/videos/`)
2. **Rename it** to `background.mp4` or `background.webm`
3. **Video Requirements:**
   - **Format:** MP4 (recommended) or WebM
   - **Resolution:** 1920x1080 (Full HD) or 1280x720 (HD) recommended
   - **Duration:** Looping video works best (15-60 seconds)
   - **File Size:** Keep under 10MB for faster loading
   - **Content:** Abstract patterns, nature scenes, or subtle animations work best

### Video Recommendations

**Best Types of Videos:**
- Abstract geometric patterns
- Slow-moving nature scenes (clouds, water, plants)
- Soft color gradients
- Particle effects
- Minimal motion backgrounds

**Where to Find Free Videos:**
- [Pexels Videos](https://www.pexels.com/videos/)
- [Pixabay](https://pixabay.com/videos/)
- [Coverr](https://coverr.co/)
- [Videvo](https://www.videvo.net/)

### Current Configuration

The video is configured with:
- **Opacity:** 40% (can see through to maintain readability)
- **Auto-play:** Yes
- **Loop:** Yes
- **Muted:** Yes (for auto-play compatibility)
- **Overlay:** Gradient overlay for better content visibility

### Customizing the Video Settings

If you want to adjust the video appearance, edit `StudentDashboard.jsx`:

```jsx
// Change opacity (line ~2340)
opacity: 0.4, // Change this value (0.0 to 1.0)

// Change gradient overlay strength (line ~2359)
background: "linear-gradient(..., 0.75) ..." // Adjust the alpha values
```

### Fallback

If no video is added, the dashboard will show a gradient background instead, so the interface remains fully functional.

### Example Search Terms

When looking for videos, try searching for:
- "abstract background loop"
- "minimal motion background"
- "soft gradient animation"
- "nature timelapse slow"
- "particle effects background"

---

**Note:** The video plays in the background automatically. All dashboard features and content appear as an overlay with glassmorphism effects for a modern, professional look.
