

# CS2 Skin Trading Platform - Full Feature Plan

## 🎯 Project Overview
A professional CS2 skin trading website with a dark gaming aesthetic (black, white, and neon accents), featuring Steam authentication, real-time inventory management, skin marketplace, and a unique balance system where users can top up with money or earn site credit.

---

## 🎨 Design System & Branding

### Visual Identity
- **Primary Colors**: Deep black backgrounds (#0a0a0a), pure white text
- **Accent Colors**: Neon cyan/teal for primary actions, neon pink for highlights, subtle neon green for success states
- **Typography**: Modern gaming-inspired fonts (Inter/Rajdhani)
- **Effects**: Subtle glow effects on hover, smooth transitions, gradient neon borders on cards

### Pages to Build
1. **Landing Page** - Hero section with animated skins, stats counters, trust indicators
2. **Trade Page** - Main trading interface (split view: your inventory | site inventory)
3. **Marketplace** - Browse all available skins with advanced filters
4. **Profile/Dashboard** - User stats, trade history, balance, settings
5. **Auth Pages** - Steam login flow
6. **FAQ/Support** - AI chat support integration

---

## 🔐 Authentication & User System

### Steam Integration
- Sign in with Steam (OpenID authentication)
- Automatic Steam profile sync (avatar, username, Steam ID)
- Trade URL storage for receiving trade offers
- Steam inventory fetching and caching

### User Profile Data
- Site balance (money that can be used for trades)
- Trade history and statistics
- Referral code and referral stats
- User trust rating/reviews

---

## 🎮 Core Trading Features

### Skin Inventory System
- Fetch user's CS2 inventory from Steam
- Display skin details: name, wear level (FN/MW/FT/WW/BS), float value, StatTrak
- Real-time pricing via price APIs (Steam Market, third-party price providers)
- Rarity color coding (Consumer → Contraband)

### Trading Interface
- **Your Items Panel**: Show user's tradeable inventory with search/filters
- **Site Items Panel**: Show site's available inventory
- **Trade Summary**: Selected items from both sides with running total
- **Balance System**:
  - If user's items < site items value → Pay difference from balance or add funds
  - If user's items > site items value → Receive credit to site balance
  - Option to cash out balance (future feature)

### Trade Processing
- Trade bot integration for automated trade offers
- Trade confirmation and status tracking
- Trade history with receipts

---

## 🛒 Marketplace Features

### Skin Catalog
- Browse all site inventory
- Advanced filters:
  - Weapon type (Rifles, Knives, Gloves, etc.)
  - Skin name/collection
  - Price range
  - Wear level
  - Rarity
  - StatTrak toggle
- Sorting: Price, Popularity, Newest
- Quick "Add to Trade" functionality

### Skin Detail View
- Large skin preview image
- Full details (wear, float, pattern, stickers if any)
- Price comparison with Steam Market
- Similar items suggestions

---

## 💰 Balance & Payment System

### Site Balance
- View current balance
- Add funds via payment methods
- Balance history log
- Receive credit from uneven trades

### Payment Integration (Stripe)
- Credit/debit card deposits
- Secure payment processing
- Transaction receipts

---

## ⭐ Social & Trust Features

### User Reviews & Ratings
- Rate completed trades (1-5 stars)
- Public trust score on profiles
- Review moderation system

### Referral Program
- Unique referral codes per user
- Bonus balance for successful referrals
- Referral dashboard with stats
- Tiered rewards based on referrals

---

## 🤖 AI Support Chat

### AI-Powered Help
- Floating chat widget
- FAQ handling and trade guidance
- Basic troubleshooting assistance
- Escalation option for complex issues (future: human handoff)

---

## 📊 Dashboard & Analytics

### User Dashboard
- Total trades completed
- Total trade value
- Current balance
- Recent activity feed
- Quick links to common actions

### Site Statistics (Public)
- Total trades on platform
- Active users count
- Total item value traded
- Live activity feed (anonymous)

---

## 🛠 Technical Architecture

### Backend (Supabase + Edge Functions)
- **Database**: Users, trades, inventory cache, reviews, referrals, balance transactions
- **Edge Functions**: Steam API integration, price fetching, trade processing
- **Storage**: Caching skin images

### Security
- Row-Level Security for all user data
- Secure handling of Steam credentials
- Rate limiting on API calls
- Input validation throughout

### Steam Integration Setup (Guidance Provided)
- Steam Web API key configuration
- Trade bot account setup instructions
- Trade URL validation

---

## 📅 Development Phases

### Phase 1: Foundation
- Design system & component library
- Landing page with mock data
- Steam authentication
- User profile basics

### Phase 2: Core Trading
- Inventory fetching & display
- Trading interface UI
- Marketplace with filters
- Skin detail views

### Phase 3: Transaction System
- Balance system
- Stripe payment integration
- Trade processing logic

### Phase 4: Social Features
- User reviews & ratings
- Referral system
- AI support chat

### Phase 5: Polish & Launch
- Performance optimization
- Mobile responsiveness
- Final testing & bug fixes

---

## 🚀 Future Expansion (Post-MVP)
- Rust & Dota 2 game support
- Giveaways & promotional events
- Cryptocurrency payments
- Balance withdrawal/cashout
- Mobile app

