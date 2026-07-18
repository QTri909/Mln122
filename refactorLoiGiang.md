Please replace or refactor the entire workspace layout code of this page to strict Dashboard application standards. The layout must fit exactly within 100% of the viewport height (100vh) without causing the main browser window to scroll, ensuring the bottom toolbar is permanently visible and never cut off.

Here is the exact layout tree you must implement using Tailwind CSS:

1. Root Viewport Wrapper:
   - Must be: `className="flex h-screen w-full flex-col overflow-hidden bg-slate-50"`
   - This encapsulates everything: Header on top, Workspace in the middle, Toolbar at the bottom.

2. Upper Header Section:
   - Must be wrapped in `flex-none` to keep its layout static and prevent shrinking:
     `<header className="flex-none">... (Keep current MLN122 header & top tabs) ...</header>`

3. Main Workspace Area (The 3-Column Grid):
   - Wrap this container in: `className="flex flex-1 overflow-hidden gap-4 px-6 py-4"`
   - This divides the space into Left Sidebar, Center Layout, and Right Sidebar cleanly within the remaining space.
   
   A. Left Sidebar ("Nội dung bài học"):
      - Must have independent scroll behavior: `className="w-64 flex-none overflow-y-auto h-full ..."`
   
   B. Center Column Layout (CRITICAL FIX):
      - This must be a vertical flex column that occupies all middle space without expanding the window:
        `className="flex flex-col flex-1 h-full overflow-hidden gap-4"`
      - Inside this Center Column, layout the components exactly like this:
        * Top Slide Viewer: `className="flex-1 min-h-0 overflow-hidden ..."` (Ensures the slide viewer takes up maximum available height, but `min-h-0` strictly stops internal slide images from pushing the height out bounds).
        * Bottom Transcript Box ("LỜI GIẢNG CỦA GIÁO VIÊN"): Lock this box to a compact, static height so it NEVER alters the main flow. Give it an independent scrollbar:
          `className="h-[180px] min-h-[180px] flex-none border border-border bg-white rounded-2xl p-4 overflow-y-auto"`
   
   C. Right Sidebar ("Shizuku Live2D"):
      - Must fit cleanly inside the workspace area: `className="w-80 flex-none overflow-hidden h-full ..."`

4. Bottom Audio Toolbar ("MLN122 AUDIO ENGINE"):
   - Place this component at the absolute root bottom, inside the main vertical flow as a non-shrinking footer:
     `<footer className="flex-none border-t border-border bg-white px-6 py-4 shadow-xl">... (Keep current toolbar content) ...</footer>`

Please meticulously check all parent containers to make sure `h-screen`, `flex-1`, and `overflow-hidden` are properly inherited. Double check that no nested content uses raw pixel values or dynamic heights that could bleed past the 100vh window bounds. Let's fix this layout once and for all.