# Cookie Jar

A React Native iOS app for storing and retrieving motivational content. Save your favorite quotes, tweets, and videos as "cookies" and pull one out whenever you need a boost.

![App Icon](app_icon.png)

## Features

- **Pull a Cookie** - Get a random piece of motivation from your collection
- **Add Content** - Save text quotes, tweets, or YouTube videos
- **Library** - Browse and manage all your saved cookies
- **Haptic Feedback** - Satisfying tactile responses throughout the app

## Tech Stack

- [Expo](https://expo.dev/) (SDK 54)
- [React Native](https://reactnative.dev/) 0.81
- [Expo Router](https://docs.expo.dev/router/introduction/) for navigation
- [Supabase](https://supabase.com/) for backend
- TypeScript

## Getting Started

### Prerequisites

- Node.js 18+
- iOS Simulator or physical device
- [Expo CLI](https://docs.expo.dev/get-started/installation/)

### Installation

```bash
# Clone the repository
git clone https://github.com/Arshh-Mansuri/Cookie-Jar-IOS-app.git
cd Cookie-Jar-IOS-app

# Install dependencies
npm install

# Start the development server
npm start
```

### Running on iOS

```bash
npm run ios
```

## Project Structure

```
cookie-jar/
├── app/                # App screens (Expo Router)
│   ├── home.tsx        # Main screen with cookie jar
│   ├── create.tsx      # Add new cookies
│   ├── library.tsx     # View all cookies
│   ├── player.tsx      # Display cookie content
│   └── settings.tsx    # App settings
├── lib/                # Utilities and services
│   └── storage.ts      # Cookie storage logic
├── constants/          # Theme and configuration
└── assets/             # Images and fonts
```

## License

MIT