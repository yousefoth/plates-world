<p align="center">
  <img src="assets/icon.png" width="110" alt="Alam Allawhat logo" />
</p>

<h1 align="center">عالم اللوحات · Alam Allawhat</h1>

<p align="center">
  A mobile marketplace for buying and selling distinctive vehicle license plates in Saudi Arabia.
</p>

---

## ✨ Features

- 🔐 **Accounts**: email sign-up and login with Supabase Auth (Arabic error messages)
- 🚘 **Plate listings**: add a plate with digits, Arabic letters, type (private, public, transport), price and city
- 🔎 **Search**: find plates by number or letters
- ❤️ **Favorites**: save plates you like
- 💬 **Chat & WhatsApp**: message sellers inside the app or jump to WhatsApp
- 💰 **Sales & commission**: sellers record a sale and see how to pay the app commission
- 🛡️ **Admin panel**: moderate listings and users
- 📜 **Legal pages**: terms of use and privacy policy
- 🌙 Arabic-first, right-to-left, dark gold theme

## 🛠️ Tech stack

| Layer | Technology |
|-------|------------|
| App | React Native + Expo (TypeScript) |
| Backend | Supabase (PostgreSQL, Auth, Row Level Security) |
| Platforms | Android, iOS and Web |

## 🚀 Getting started

```bash
git clone https://github.com/yousefoth/alam-allawhat.git
cd alam-allawhat
npm install
cp .env.example .env   # then add your Supabase URL and key
npx expo start
```

Create the database by running the SQL files in `supabase/` on your Supabase project, starting with `schema.sql`.

## 📁 Project structure

```
App.tsx              App shell and tab navigation
src/screens/         Home, Search, Details, Add, Chats, Profile, Admin, Sale...
src/components/      Plate card, plate view, modals, UI parts
src/store.tsx        App state and Supabase data access
supabase/            Database schema, policies and hardening
```

## 👤 Author

**Yousef Alothman**, AI student at Majmaah University
[GitHub](https://github.com/yousefoth) · [LinkedIn](https://www.linkedin.com/in/yousef-alothman-031736276/)
