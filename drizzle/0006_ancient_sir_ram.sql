CREATE TABLE `notice_candidates` (
	`id` text PRIMARY KEY NOT NULL,
	`source_id` text NOT NULL,
	`fingerprint` text NOT NULL,
	`before_links` text NOT NULL,
	`after_links` text NOT NULL,
	`observed_at` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`draft` text,
	`published` text,
	`reviewed_by` text,
	`published_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `notice_source_fingerprint` ON `notice_candidates` (`source_id`,`fingerprint`);--> statement-breakpoint
CREATE TABLE `notice_monitors` (
	`id` text PRIMARY KEY NOT NULL,
	`fingerprint` text,
	`links` text DEFAULT '[]' NOT NULL,
	`checked_at` text,
	`success_at` text,
	`next_check` text,
	`lease` text,
	`status` text DEFAULT 'never' NOT NULL,
	`error` text
);
