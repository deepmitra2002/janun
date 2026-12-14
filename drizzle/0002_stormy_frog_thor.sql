CREATE TABLE `document_decisions` (
	`id` text PRIMARY KEY NOT NULL,
	`pair` text NOT NULL,
	`version` integer NOT NULL,
	`content` text NOT NULL,
	`actor_id` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `document_decision_version` ON `document_decisions` (`pair`,`version`);