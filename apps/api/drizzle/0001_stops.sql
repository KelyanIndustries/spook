CREATE TABLE "stops" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"lat" double precision NOT NULL,
	"lon" double precision NOT NULL,
	"feed" text NOT NULL,
	"modes" text[] NOT NULL,
	"stop_ids" text[] NOT NULL
);
--> statement-breakpoint
CREATE INDEX "stops_name_trgm_idx" ON "stops" USING gin (immutable_unaccent(lower("name")) gin_trgm_ops);