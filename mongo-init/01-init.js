// MongoDB initialization script for Algomate
// This script runs when the MongoDB container starts for the first time

// Switch to the algomate database
db = db.getSiblingDB('algomate');

// Create a user for the application
db.createUser({
  user: 'algomate_user',
  pwd: 'algomate_password',
  roles: [
    {
      role: 'readWrite',
      db: 'algomate'
    }
  ]
});

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "username": 1 }, { unique: true });
db.users.createIndex({ "githubId": 1 });

// Log initialization completion
print('MongoDB initialization completed for Algomate database');
