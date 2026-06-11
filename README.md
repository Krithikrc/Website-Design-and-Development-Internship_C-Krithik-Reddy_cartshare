# CartShare
A collaborative shopping cart web app built as a frontend project using HTML, CSS, Bootstrap 5, and vanilla JavaScript.
A collaborative shopping cart web app built as a frontend project. The idea came from a common problem in group living — when a dorm, office team, or travel group places a joint online order, there is no simple way to track who added what, see the running total, or know if the group has hit the free shipping minimum. CartShare solves that without needing any backend or user accounts.
The idea came from a common problem in shared living — when a group places a joint online order, there is no easy way to coordinate who is adding what, track the running total, or know if the group has hit the free shipping minimum. This app tries to solve that in a simple way, without needing a backend or any accounts.
Live Demo: [https://webdevelopmentkrithikreddycartshare.netlify.app/]

---
## Technologies Used
- HTML5
- CSS3
- Bootstrap 5 (for layout and components)
- Bootstrap 5
- Bootstrap Icons
- Vanilla JavaScript (no frameworks)
- localStorage and sessionStorage (browser APIs for data storage and session management)
- Vanilla JavaScript
- localStorage and sessionStorage (for data storage and session handling)
- html2pdf.js (for PDF export)
---
## Features
- Join a shared room using a room code — anyone with the same code sees the same cart
- Add items with name, price, and quantity
- See who added each item (tracked by name and phone number)
- Add items with name, unit price, and quantity
- See who added each item in the cart
- Live progress bar tracking the $75 free shipping threshold
- Timestamped activity log showing all actions in the room
- Export the cart as a PDF receipt or print it
- Real-time sync between tabs in the same browser using the localStorage storage event
- Timestamped activity log showing all join, add, and remove actions
- Export the cart as a PDF receipt or send it to the printer
- Real-time sync between tabs in the same browser
---
## How to Use
**Step 1 — Open the app**
1. Open the app and enter your name, phone number, and a room code of your choice
2. Share the same room code with others in your group — they open the app and enter the same code to join
3. Anyone in the room can add or remove items using the form on the left
4. The progress bar at the top tracks the total against the $75 free shipping goal and updates in real time
5. The activity log at the bottom records every action with a timestamp
6. When done, use the Download Receipt PDF or Print Receipt buttons to export the final cart
Go to the Netlify link or run it locally.
**Step 2 — Join a room**
Enter your name, a 10-digit phone number, and a room code. The room code can be anything like `ROOM-101` or `DORM-A`. Click Enter Room.
**Step 3 — Share the room code**
Tell others in your group to open the same link and enter the exact same room code. They will see the same cart.
**Step 4 — Add items**
Use the form on the left. Enter the item name, unit price, and quantity, then click Add to Cart. The table and grand total update immediately.
**Step 5 — Track the threshold**
The progress bar at the top shows the cart total against the $75 free shipping goal. It shows how much more is needed, and turns green once the target is reached.
**Step 6 — Export**
Click Download Receipt PDF to save a formatted PDF of the cart, or click Print Receipt to open the print dialog. In both cases, only the cart table is shown in the output — all buttons and forms are hidden.
---
## Running Locally
There is no installation or build step. The only requirement is that the files are served over a local server, not opened directly from the file system.
This is a static project with no build step or dependencies to install. It just needs to be served over a local server because opening the HTML file directly will break the tab sync feature.
**Option 1 — VS Code Live Server (recommended)**
**Using VS Code Live Server**
1. Download and install [Visual Studio Code](https://code.visualstudio.com).
2. Open VS Code and go to the Extensions panel (Ctrl+Shift+X).
3. Search for **Live Server** by Ritwick Dey and install it.
4. Open the `cartshare` folder in VS Code using File > Open Folder.
5. Right-click on `index.html` in the file explorer and select **Open with Live Server**.
6. The app will open automatically in your browser at `http://127.0.0.1:5500`.
1. Install [Visual Studio Code](https://code.visualstudio.com)
2. Open the Extensions panel with Ctrl+Shift+X
3. Search for Live Server by Ritwick Dey and install it
4. Open the `cartshare` folder in VS Code via File > Open Folder
5. Right-click `index.html` in the sidebar and select Open with Live Server
6. The app opens at `http://127.0.0.1:5500`
**Option 2 — Node.js**
**Using Node.js**
If you have Node.js installed, run this in the `cartshare` folder:
```bash
npx http-server . -p 8000
```
Then open `http://localhost:8000` in your browser.
**Important:** Do not open `index.html` by double-clicking the file. When opened as a `file://` URL, the cross-tab sync will not work. Always use one of the methods above.
> Do not open `index.html` by double-clicking it. The `file://` protocol will break the cross-tab sync.
---

## How the Sync Works
There is no backend. Cart data is saved in `localStorage` using the room code as part of the key. When one tab updates the cart, the browser fires a `storage` event that other tabs pick up, and they re-render the cart automatically.
This works between multiple tabs or windows in the same browser. It does not work across different browsers (Chrome and Firefox have separate localStorage) or across different devices.
---
## Project Structure
```
---
## Limitations
## Miscellaneous
- No backend — data is stored in the browser and will be lost if storage is cleared
- Only syncs within the same browser, not across different browsers or devices
- No item editing — remove and re-add if you need to change something
- No authentication — anyone with the room code can join
- Cart data is stored in the browser's localStorage under a key based on the room code. Clearing browser data will erase the cart.
- The sync works between tabs or windows in the same browser only. Different browsers like Chrome and Firefox have separate localStorage and cannot share a cart.
- There is no authentication. Anyone who has the room code can join and edit the cart.
- Items cannot be edited after adding. Remove the item and add it again with the correct values.
---
## License
MIT

