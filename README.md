# Appwrite Movie Tracker

This project uses Appwrite to manage a movie tracking database, as well as authorize users for their own unique tracking.

## Installation
Download zip file


## How to use it

Create a database on Appwrite
Ensure database has four attributes: 

| Key         | Type    | Required | Default |
| ----------- | ------- | -------- | ------- |
| `title`     | String  | Yes      | —       |
| `rating`    | Integer | No       | —       |
| `watched `  | Boolean | Yes      | `false` |
| `userId`    | String  | Yes      | —       |



Create a `config.js` file and copy and paste:

```
const ENV = {
    APPWRITE_ENDPOINT: "INSERT-YOUR-ENDPOINT-HERE",
    APPWRITE_PROJECT_ID: "INSERT-YOUR-PROJECT-ID-HERE",
    APPWRITE_DATABASE_ID: "INSERT-YOUR-DATABSE-ID-HERE",
    APPWRITE_COLLECTION_ID: "INSERT-YOUR-COLLECTION-ID-HERE"
};
```


