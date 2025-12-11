# 100-Replies: X(Twitter) Reply Tracker

A simple tool to track your daily replies on X (formerly Twitter). The goal is to hit 100 replies per day.

## Project Structure

This project contains two versions of the same app(kinda), built for learning purposes:

1.  **`vanilla/`**: The basic version built with just HTML, CSS, and JavaScript. No frameworks.
2.  **`react/`**: The modern version built with React, TypeScript, and Tailwind CSS.
3. might try using a proper chrome extension framework next

## Features

*   **Daily Counter**: Tracks how many replies you've made today.
*   **Progress Bar**: Visual indicator of your progress towards the 100-reply goal.
*   **Auto-Reset**: Resets the count daily (or manually via a button).
*   **Chrome Storage**: Saves your progress so it persists even if you close the browser.

## How to Use

*   **Vanilla**: Load the extension in Chrome Developer Mode pointing to the `vanilla` folder.
*   **React**: Run `npm run build` in the `react` folder, then load the `dist` folder in Chrome Developer Mode.
