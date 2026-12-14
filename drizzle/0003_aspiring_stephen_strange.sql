CREATE TABLE `catalogue_audit` (
	`id` text PRIMARY KEY NOT NULL,
	`actor_id` text NOT NULL,
	`action` text NOT NULL,
	`target` text NOT NULL,
	`note` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `catalogue_services` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`category` text NOT NULL,
	`status` text NOT NULL,
	`record` text NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `catalogue_services_slug_unique` ON `catalogue_services` (`slug`);--> statement-breakpoint
CREATE TABLE `catalogue_sources` (
	`id` text PRIMARY KEY NOT NULL,
	`service_id` text NOT NULL,
	`url` text NOT NULL,
	`title` text NOT NULL,
	`agency` text NOT NULL,
	`current_version` text
);
--> statement-breakpoint
CREATE TABLE `catalogue_versions` (
	`id` text PRIMARY KEY NOT NULL,
	`source_id` text NOT NULL,
	`status` text NOT NULL,
	`content` text NOT NULL,
	`claims` text NOT NULL,
	`retrieved_at` text NOT NULL,
	`verified_at` text,
	`review_due` text
);
--> statement-breakpoint
CREATE TABLE `research_records` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`kind` text NOT NULL,
	`table_name` text NOT NULL,
	`record` text NOT NULL,
	`search_text` text NOT NULL
);
