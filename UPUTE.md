# Setting up the quiz (once)

You don't build a server. Firebase (by Google) is the cloud part, and the free "Spark" plan
allows 100 phones/tabs at once. Easiest on a computer.

## 1. Firebase (the live connection)
1. Go to https://console.firebase.google.com and sign in with your Google account.
2. Create a new project, name it `kviz`. You can turn Google Analytics off.
3. In the left menu: **Databases & Storage > Realtime Database > Create database**.
4. Location: **Belgium (europe-west1)**. Mode: **Locked mode**.
5. Open the **Rules** tab, delete everything, paste this and press **Publish**:

```json
{
  "rules": {
    "rooms": {
      "$code": { ".read": true, ".write": true }
    }
  }
}
```

6. Go to the project overview page, press the **Web** icon `</>`, name it `kviz`, press **Register app**.
   You don't need Firebase Hosting.
7. Copy the block that starts with `const firebaseConfig = {` and send it to Claude.
   It must contain `databaseURL`. If it doesn't, also copy the address shown at the top of the
   Realtime Database page. (These web settings are meant to be public, not a password.)

## 2. GitHub (puts the website online)
1. Make a free account at https://github.com.
2. Connect it to Claude at https://claude.ai/connect-github.
3. Tell Claude "make the repository". You confirm a form. Choose **Public**
   (needed for free website hosting).
4. After Claude uploads the files: on GitHub open the repository, **Settings > Pages >
   Deploy from a branch**, choose `main` and `/ (root)`, press **Save**.
5. After a few minutes your links are:
   - You (mirror to TV): `https://YOURNAME.github.io/REPOSITORY/host.html`
   - Players: they scan the QR code on the TV.

## Quiz night
1. Open the host link, turn the phone sideways, mirror it to the TV (Samsung: **Smart View**).
2. Players scan the QR code and type their names.
3. Press **Počni kviz**, then **Cijeli zaslon** / ⛶ for full screen.
4. Try it with two phones a day before.

## Rules of the game
- The first player is picked at random and chooses a tile (on their phone, or you tap it).
- You have 3 seconds to read the question before buzzing opens. Pressing too early locks that phone for 1 second.
- First buzz wins. **Točno**: gets the points and chooses next. **Krivo**: loses the points,
  the others can buzz. (The minus can be switched off before the start.)
- **Which quiz**: choose "1. kviz" or "2. kviz" on the start screen. After it ends you can play the other one, or go straight to the final standings.
- **Sideways**: pressing "Počni kviz" or ⛶ switches to full screen and landscape on Android. An iPhone cannot be turned by a web page: switch off rotation lock and turn it.
- **Lobby song**: tap play on the YouTube video on the start screen (Library of Ruina, "Lobby"). It stops when the quiz starts. It needs internet and YouTube may show an advert first. If you have the song as a file on your phone, pick it with "🎵 Pjesma za lobby" and it plays instead of the video.
- **Music**: "Sneaky Snitch" plays once the quiz starts, loud on the board and quiet during questions; 🔊 mutes it. "🎵 Pjesma za igru" plays a song file from your phone instead (it stays on the phone), and "↩ Izvorne pjesme" switches everything back.
- **Start**: a wheel on the TV draws who picks first.
- **Buzzing**: opens by itself 3 seconds after the question appears. Whoever buzzes has 10 seconds (20 for Nabroji 5); you press Točno or Krivo.
- **Two quizzes**: after the first 5 categories press "Kraj 1. kviza". Its points are saved and the second quiz starts from zero; the final screen adds both together.
- **Starting over**: press "↺ Reset" (on the board, a question or the break screen). Points and played questions are cleared and the players stay. "Nova soba" in the lobby starts an empty room.
- **Taking a break**: you can close everything at any time. Open `host.html` again on the same phone and the game is where you left it. On another device press "Spremljena igra" in the lobby and type the room code.
- **Pogodi cijenu**: whoever wants to play types a price. The closest gets the points; the others who played lose them (turn minus points off to avoid that).
- **Nabroji 5**: Type what the player says into the box and press "Provjeri". Green counts, red is not on the list; tap a red one to accept it anyway. You still press Točno or Krivo.
- **Pogodi alkohol**: the bottle is a black shape until the answer is shown. You reveal hints one by one.
- Tap a name at the bottom to fix a score or remove a player.

## Questions
They are in `js/questions.js`.
