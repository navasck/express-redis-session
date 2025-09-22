## caching with Redis

```bash
# development
curl http://localhost:3000/users/1

👉 First request → Cache miss (fetches from API, stores in Redis).
👉 Second request → Cache hit (fetches from Redis).

```


## In ubuntu cli

```bash

   sudo apt-get install redis

   # start the redis server
   sudo service redis-server start

   # connect to redis
   redis-cli



    # in redis-cli

    # Redis Strings

    > SET user:1:name "Alice"
    OK
    > GET user:1:name
    "Alice"

    SETNX key value (it will not over ride existing ones)

    SETEX age 10 200  (store for 10 ms)
    ttl age

    set multiple keys to multiple values in a single atomic operation.
    MSET key1 value1 key2 value2 ...
    MSET user:2 liya user:3 izan

    # to list all keys
    keys *

    # retrieve the values of multiple keys in a single operation.
    MGET key1 key2 ... keyN

    set count 1
    incr count
    incrby count 5
    decr count
    get count

```