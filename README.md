# Star Wars Data Explorer

A Star Wars-themed front-end project built with HTML, CSS, and JavaScript using the Swapi.Tech API.

## Project Overview

Star Wars Data Explorer is a responsive single-page web application that fetches live data from the Star Wars API and displays it in a clean, cinematic interface. The project focuses on working with public API data, rendering that data dynamically with JavaScript, and allowing users to move between multiple API endpoints without reloading the page.

This project uses the following Star Wars API endpoints:
- Films
- Characters
- Planets

Users can:
- navigate between sections
- fetch live API data from multiple endpoints
- search within the current section
- open a detail modal for more information
- reset their search and return to the full dataset

## Features

- Uses live data from the Swapi.Tech API
- Displays data from 3 endpoints
- Includes navigation between endpoint views
- Makes new GET requests when switching sections
- Includes search with error handling
- Shows modal popups with extra details
- Uses a responsive card layout
- Styled with a readable, themed interface

## Technologies Used

- HTML5
- CSS3
- JavaScript (Vanilla JS)
- Swapi.Tech API

## API Endpoints Used

- `https://www.swapi.tech/api/films`
- `https://www.swapi.tech/api/people`
- `https://www.swapi.tech/api/planets`

## Project Structure

```text
star-wars-data-explorer/
  index.html
  style.css
  script.js
  README.md
  assets/
    star-wars-data-explorer-logo.svg
    star-wars-data-explorer-header-logo.svg
    favicon.svg
```

## How to Run the Project

### Option 1: Open directly in the browser
1. Download or clone this repository.
2. Open the project folder.
3. Double-click `index.html`.

### Option 2: Use VS Code with Live Server
1. Open the project folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html`.
4. Click **Open with Live Server**.

## How to Use the App

1. Open the app in your browser.
2. The Films section loads first.
3. Click the navigation buttons to switch between Films, Characters, and Planets.
4. Each section loads fresh API data.
5. Use the search bar to search within the currently selected section.
6. Click **View Details** on any card to open the detail modal.
7. Close the modal by clicking the close button, clicking outside the modal, or pressing the `Escape` key.

## Search Error Handling

The search feature includes the following error handling:

- Empty input shows an error message
- One-character input shows an error message
- No matching results shows a “no results” message

## Assignment Requirements Met

### Structure
- [x] Public GitHub repository
- [x] HTML document
- [x] CSS document
- [x] JavaScript file that retrieves API data
- [x] README file with run instructions

### Content
- [x] Data from at least 2 API endpoints
- [x] Navigation between endpoint sections
- [x] New GET requests when changing sections

### Functionality
- [x] Readable and well-structured code
- [x] Search feature with error handling
- [x] Responsive and accessible layout
- [x] Clear instructions for running the project

## Future Improvements

Possible improvements for the project:

- Add loading animations for individual detail requests
- Add more endpoints like starships or species
- Add favorites or saved cards
- Add pagination or sorting
- Improve accessibility further with focus trapping in the modal

## Author

Whitney