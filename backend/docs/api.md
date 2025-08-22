# API Documentation

## Profile Endpoints

## Authentication

All endpoints except login and registration require authentication. Include the JWT token in a cookie named 'jwt' that is automatically set after login.

## OAuth Authentication

### Google OAuth

- **URL**: `/api/v1/auth/google`
- **Method**: `GET`
- **Description**: Initiates Google OAuth authentication flow

### GitHub OAuth

- **URL**: `/api/v1/auth/github`
- **Method**: `GET`
- **Description**: Initiates GitHub OAuth authentication flow

### Logout

- **URL**: `/api/v1/auth/logout`
- **Method**: `GET`
- **Description**: Logs out the current user

## User Management

### Get User Profile

- **URL**: `/api/v1/pvt/user`
- **Method**: `GET`

### Get Combined Profile

- **URL**: `/api/v1/profile/combined`
- **Method**: `GET`
- **Authentication**: Required
- **Success Response**:
  - **Code**: 200
  - **Content**: Combined GitHub and coding profile data
- **Error Response**:
  - **Code**: 401
  - **Content**: `{ "message": "Unauthorized" }`
  - **Code**: 404
  - **Content**: `{ "message": "No profile data found" }`
  - **Code**: 500
  - **Content**: `{ "message": "Error retrieving profile data" }`
- **Authentication**: Required
- **Success Response**:
  - **Code**: 200
  - **Content**: User object
- **Error Response**:
  - **Code**: 401
  - **Content**: `{ "message": "Unauthorized" }`
  - **Code**: 404
  - **Content**: `{ "message": "User not found" }`
  - **Code**: 500
  - **Content**: `{ "message": "Error retrieving user" }`

### Update User

- **URL**: `/api/v1/pvt/user/update`
- **Method**: `PUT`
- **Authentication**: Required
- **Request Body**:

```json
{
  "name": "Updated Name",
  "email": "updated@email.com",
  "platforms": {},
  "social": {}
}
```

- **Success Response**:
  - **Code**: 200
  - **Content**: `{ "message": "Updated successfully" }`
- **Error Response**:
  - **Code**: 400
  - **Content**: `{ "message": "User not found" }`
  - **Code**: 500
  - **Content**: `{ "message": "Error updating user" }`

## Friend Management

### Add Friend

- **URL**: `/api/v1/pvt/friend/add`
- **Method**: `POST`
- **Authentication**: Required
- **Request Body**:

```json
{
  "username": "friend_username"
}
```

- **Success Response**:
  - **Code**: 200
  - **Content**: Success message
- **Error Response**:
  - **Code**: 400
  - **Content**: `{ "message": "Username is required" }` or `{ "message": "Already friends" }`
  - **Code**: 404
  - **Content**: `{ "message": "User not found" }`

### Remove Friend

- **URL**: `/api/v1/pvt/friend/remove`
- **Method**: `POST`
- **Authentication**: Required
- **Request Body**:

```json
{
  "username": "friend_username"
}
```

- **Success Response**:
  - **Code**: 200
  - **Content**: Success message
- **Error Response**:
  - **Code**: 400
  - **Content**: `{ "message": "Username is required" }`
  - **Code**: 404
  - **Content**: `{ "message": "User not found" }`

## Avatar Management

### Get Avatar

- **URL**: `/api/v1/pvt/avatar`
- **Method**: `GET`
- **Authentication**: Required
- **Success Response**:
  - **Code**: 200
  - **Content**: Avatar object
- **Error Response**:
  - **Code**: 401
  - **Content**: `{ "message": "Unauthorized" }`
  - **Code**: 404
  - **Content**: `{ "message": "Avatar not found" }`

### Create Avatar

- **URL**: `/api/v1/pvt/avatar`
- **Method**: `POST`
- **Authentication**: Required
- **Request Body**: Avatar data object
- **Success Response**:
  - **Code**: 201
  - **Content**: Created avatar object
- **Error Response**:
  - **Code**: 401
  - **Content**: `{ "message": "Unauthorized" }`

### Update Avatar

- **URL**: `/api/v1/pvt/avatar`
- **Method**: `PUT`
- **Authentication**: Required
- **Request Body**: Avatar data object
- **Success Response**:
  - **Code**: 200
  - **Content**: Updated avatar object
- **Error Response**:
  - **Code**: 401
  - **Content**: `{ "message": "Unauthorized" }`
