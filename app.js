import express from 'express';
import Redis from 'ioredis';
import fetch from 'node-fetch';

const app = express();
const redis = new Redis({
  host: 'localhost',
  port: 6379,
  // password: "yourpassword"
});
const PORT = 3000;
const MOCK_API = 'https://jsonplaceholder.typicode.com/users';

// Caching middleware
const cacheMiddleware = (durationInSeconds) => {
  return async (req, res, next) => {
    // This prevents caching different resources under the same key.
    const cacheKey = `__express__${req.originalUrl}`;

    try {
      const cachedData = await redis.get(cacheKey);

      if (cachedData) {
        console.log(`Cache hit for ${req.originalUrl}`);
        res.set('Content-Type', 'application/json');
        return res.send(cachedData);
      }

      console.log(`Cache miss for ${req.originalUrl}`);

      // This is a clever technique. By binding res.send to a new function, it intercepts the final response body before it is sent to the client.
      const originalSend = res.send.bind(res);

      res.send = async (body) => {
        await redis.set(cacheKey, body, 'EX', durationInSeconds); // set with expiry

        // originalSend(body) is the original, unmodified res.send function from Express. It's invoked to ensure the HTTP response is actually sent back to the client after the caching logic has been executed.
        originalSend(body);
      };

      next();
    } catch (err) {
      console.error('Redis error:', err);
      next();
    }
  };
};

// Fetch user by ID from API
const fetchUserById = async (req, res) => {
  const userId = req.params.id;
  console.log(`Fetching user ${userId} from external API`);

  try {
    const response = await fetch(`${MOCK_API}/${userId}`);
    if (!response.ok) {
      return res.status(404).json({ error: 'User not found..' });
    }

    const user = await response.json();
    res.json(user);
  } catch (err) {
    console.log('Error while fetching data....', err);
    res.status(500).json({ error: 'Failed to fetch user data' });
  }
};

// Apply caching (60 seconds)
app.get('/users/:id', cacheMiddleware(600), fetchUserById);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
