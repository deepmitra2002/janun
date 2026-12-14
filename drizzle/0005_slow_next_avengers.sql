CREATE TABLE `docs_history` (
	`id` text PRIMARY KEY NOT NULL,
	`revision` integer NOT NULL,
	`action` text NOT NULL,
	`content` text NOT NULL,
	`note` text NOT NULL,
	`actor_id` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `docs_state` (
	`id` text PRIMARY KEY NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`draft` text NOT NULL,
	`published` text NOT NULL,
	`visibility` text NOT NULL,
	`updated_at` text NOT NULL,
	`published_at` text NOT NULL
);
