-- DROP TABLE IF EXISTS encouragements;
-- DROP TABLE IF EXISTS affirmations;
-- DROP TABLE IF EXISTS health_tips;
-- DROP TABLE IF EXISTS health_info;
-- DROP TABLE IF EXISTS exercise_logs;
-- DROP TABLE IF EXISTS food_logs;
-- DROP TABLE IF EXISTS sleep_logs;
-- DROP TABLE IF EXISTS water_logs;
-- DROP TABLE IF EXISTS users;

CREATE TABLE IF NOT EXISTS users(
    id serial PRIMARY KEY,
    first_name text NOT NULL,
    last_name text NOT NULL,
    username text UNIQUE NOT NULL,
    email text UNIQUE NOT NULL,
    password text NOT NULL
);

CREATE TABLE IF NOT EXISTS water_logs(
    id serial PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date date NOT NULL,
    amount_oz integer NOT NULL
);

CREATE TABLE IF NOT EXISTS sleep_logs(
    id serial PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date date NOT NULL,
    sleep_type text NOT NULL CHECK (sleep_type IN ('Sleep','Nap')),
    start_time timestamp NOT NULL,
    end_time timestamp NOT NULL,
    duration integer NOT NULL
);

CREATE TABLE IF NOT EXISTS food_logs (
    id serial PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date date NOT NULL,
    food_item text NOT NULL,
    quantity numeric NOT NULL DEFAULT 1,       -- how much eaten
    unit text NOT NULL DEFAULT 'piece',        -- unit, e.g., cup, piece, gram
    calories numeric,                          -- per quantity
    protein numeric,
    carbs numeric,
    fat numeric,
    fiber numeric
);


CREATE TABLE IF NOT EXISTS exercise_logs(
    id serial PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date date NOT NULL,
    exercise_type text NOT NULL CHECK (exercise_type IN ('Stretching', 'Cardio','Strength Training','Flexibility Training','Balance Training')),
    duration integer NOT NULL
);

CREATE TABLE IF NOT EXISTS health_info(
    id serial PRIMARY KEY,
    user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    height integer NOT NULL,
    weight integer NOT NULL,
    age integer NOT NULL,
    biological_sex text NOT NULL CHECK (biological_sex IN ('Male','Female','Intersex')),
    gender text NOT NULL
);

CREATE TABLE IF NOT EXISTS health_tips(
    id serial PRIMARY KEY,
    category text NOT NULL,
    tip text NOT NULL
);

CREATE TABLE IF NOT EXISTS affirmations(
    id serial PRIMARY KEY,
    message text NOT NULL
);

CREATE TABLE IF NOT EXISTS encouragements(
    id serial PRIMARY KEY,
    category text NOT NULL CHECK (category IN ('Water','Exercise','Food','Sleep')),
    milestone text NOT NULL,
    message text NOT NULL
);  