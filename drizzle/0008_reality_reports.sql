CREATE TABLE `reality_reports` (
	`id` text PRIMARY KEY NOT NULL,
	`service` text NOT NULL,
	`area` text NOT NULL,
	`amount` integer NOT NULL,
	`days` integer NOT NULL,
	`documents` text NOT NULL,
	`other` text NOT NULL,
	`outcome` text NOT NULL,
	`month` text NOT NULL,
	`created_at` text NOT NULL,
	`status` text DEFAULT 'visible' NOT NULL,
	`is_demo` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE INDEX `reality_lookup` ON `reality_reports` (`service`,`area`,`status`,`created_at`);