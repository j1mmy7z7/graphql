# Profile Page with GraphQL Integration

## Objective

The objective of this project is to learn the GraphQL query language by creating a profile page that fetches and displays user data from a provided GraphQL API. This project will cover:

- GraphQL queries for fetching user data.
- Implementing a login page that allows users to authenticate and obtain a JWT token.
- Building a user profile page to display key information and statistics.
- Using SVG to generate graphs, such as XP progress and exercise statistics.

## Features

- **User Data**: The profile page will display the following information:
  - **Username**
  - **Email**
  - **Campus**
  - **Level**
  - **KBS**
  - **Audit Ratio**
  - **Projects & Grades**: A table showing the user's project data along with their grades.
  
- **Graphs**:
  - **XP Gained**: A line graph showing the user's XP progress over time.
  - **Piscine Exercise Stats**:
    - Pass and Fail ratio for exercises (JS/Go).
    - Attempt counts for each exercise.
  - **Skills**: A section displaying the user's skills.

## API Integration

### Sign-in Endpoint

To authenticate and access user data from the GraphQL API, a **JWT token** is required. This token can be obtained via the sign-in endpoint:

- **Endpoint**: `https://learn.zone01kisumu.ke/api/auth/signin`
- **Authentication**: Basic Authentication (Base64 encoding)
- **Request Method**: POST
- **Credentials**: Username:Password or Email:Password

Once authenticated, the JWT can be used for Bearer Authentication in GraphQL queries.

### GraphQL Endpoint

The following GraphQL endpoint will be used to fetch user data:

- **Endpoint**: `https://learn.zone01kisumu.ke/api/graphql-engine/v1/graphql`

### Queries

GraphQL queries will be used to fetch the following data:

1. **User Profile Data** (e.g., username, email, campus, level, KBS, audit ratio).
2. **Projects & Grades**: A table of project names and corresponding grades.
3. **XP Data**: For the XP line graph, use data showing XP progress over time.
4. **Piscine Stats**: Use data on the pass/fail ratio for JS/Go exercises and attempts for each exercise.
5. **Skills**: List of skills the user has acquired.

### JWT Authentication

The JWT token will be included in the `Authorization` header as `Bearer <JWT_TOKEN>` for all GraphQL requests.

### Logout

A method to log out should also be provided, clearing the JWT and redirecting the user to the login page.

## UI Design

### Sections in the Profile Page:

1. **User Info Section**: Display basic information such as:
   - Username
   - Email
   - Campus
   - Level
   - KBS
   - Audit Ratio

2. **Projects & Grades Table**: A table showing each project with the corresponding grade.

3. **XP Line Graph**: A line graph that shows the XP gained by the user over time.

4. **Piscine Exercise Stats**:
   - **Pass/Fail Ratio**: A graph showing the pass/fail ratio for JS/Go exercises.
   - **Attempts**: A graph showing the number of attempts made for each exercise.

5. **Skills Section**: Display the user's skills.

### SVG Graphs

You can use SVG to create the following types of graphs:

- **XP Progress Over Time**: Line graph representing the user's XP gains over a specified period.
- **Pass/Fail Ratio**: A pie or bar chart to show the distribution of passed vs failed exercises.
- **skills**: A radar chart showing different skills and technologies interacted with

## Hosting
- I chose netlify bcoz it was easy to set-up(drag and drop)
- The project is hosted [here](https://jmuchiri-graphql.netlify.app/)

## How to Run

1. Clone this repository to your local machine.
2. login with your credentials and view your data

## Author
- James Maina Muchiri -- [github](https://github.com/j1mmy7z7)
