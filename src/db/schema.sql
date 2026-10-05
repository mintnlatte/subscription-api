create table if not exists subscription (
  id text primary key,
  user_id text not null unique,
  state text not null,
  price integer not null,
  cycle integer not null,
  next_shipping text not null,
  paused_until text
);

create table if not exists payment_notice (
  payment_id text primary key
);
