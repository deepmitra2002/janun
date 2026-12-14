CREATE TABLE `reports` (
	`id` text PRIMARY KEY NOT NULL,
	`service_slug` text,
	`reason` text NOT NULL,
	`message` text NOT NULL,
	`created_at` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL
);
