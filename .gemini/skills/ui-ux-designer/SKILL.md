---
name: ui-ux-designer
description: Expert UI/UX Design System & Aesthetics Skill for creating stunning, modern, glassmorphic, responsive web and mobile user interfaces with rich typography, vibrant color palettes, fluid animations, and accessible component design.
---

# UI/UX Design & Aesthetic Excellence Skill

This skill provides comprehensive instructions, design tokens, typography rules, animation standards, and visual guidelines for crafting world-class, state-of-the-art web and mobile user interfaces.

---

## 1. Visual Aesthetics & Theme Principles

1. **Rich Modern Aesthetics**: Every interface should wow the user at first glance. Avoid generic browser defaults or basic plain colors. Use vibrant, harmonious color palettes, dark modes, glassmorphism, dynamic gradients, and ambient lighting.
2. **Curated Color Tokens**:
   - **Background**: Deep obsidian slate (`#020617` / `hsl(222, 84%, 4.9%)`)
   - **Card / Surface**: Translucent slate (`rgba(15, 23, 42, 0.75)` / `backdrop-blur-md`)
   - **Primary Accent**: Electric Indigo (`#6366F1` / `hsl(239, 84%, 67%)`)
   - **Secondary Accent**: Vibrant Cyan (`#06B6D4` / `hsl(189, 94%, 43%)`)
   - **Status Success**: Emerald (`#10B981`), Warning: Amber (`#F59E0B`), Error: Crimson (`#EF4444`)
   - **Borders**: Subdued translucent (`rgba(255, 255, 255, 0.08)`) with glowing focus rings (`rgba(99, 102, 241, 0.4)`)

3. **Glassmorphism Spec**:
   ```css
   .glass-card {
     background: rgba(15, 23, 42, 0.75);
     backdrop-filter: blur(16px);
     -webkit-backdrop-filter: blur(16px);
     border: 1px solid rgba(255, 255, 255, 0.08);
     box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
   }
   ```

---

## 2. Typography Guidelines

- **Primary Font Family**: `'Inter'`, `'Outfit'`, or `'Plus Jakarta Sans'`, sans-serif.
- **Heading Hierarchies**:
  - `Display / H1`: `24px` to `32px`, `font-weight: 700`, `letter-spacing: -0.02em`
  - `H2 / Section Title`: `18px` to `20px`, `font-weight: 600`, `letter-spacing: -0.01em`
  - `H3 / Subtitle`: `14px` to `16px`, `font-weight: 600`
  - `Body`: `12px` to `14px`, `font-weight: 400`, `line-height: 1.5`
  - `Caption / Monospace`: `10px` to `11px`, `font-family: 'Fira Code', monospace`

---

## 3. Motion & Interaction Standards

1. **Transitions**: All hover, focus, and active states must use smooth transitions (`transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1)`).
2. **Micro-Interactions**:
   - Buttons: Slight scale down on active press (`transform: scale(0.98)`).
   - Cards: Subtle hover lift (`transform: translateY(-2px)` with increased border glow).
   - Badges & Status Indicators: Pulsing ambient light rings for active/running states.
3. **Animations**: Smooth modal fade-in and scale-in (`animate-in fade-in zoom-in-95 duration-200`).

---

## 4. Mode-Aware Interface Architecture

For AI-native applications that operate across multiple autonomy levels:
- **Explore Mode**: Minimalist, high-clarity classic browsing interface.
- **Assist Mode**: Inline assistant panel with quick-action pill buttons and summary cards.
- **Execute Mode**: Multi-step plan step cards with status indicators (Pending, Running, Blocked, Awaiting Approval, Completed).
- **Human Approval Gating**: High-contrast, unmissable warning modals for any irreversible action (`submit_form`, `make_payment`, `delete_data`, `send_message`).

---

## 5. Accessibility & Responsive Best Practices

1. **WCAG AA/AAA Contrast**: High text-to-background contrast across dark & light modes.
2. **Focus Visibility**: Clear focus rings on keyboard navigation (`outline: 2px solid #6366f1`).
3. **Touch Targets**: Minimum 44x44px touch targets on mobile interfaces.
