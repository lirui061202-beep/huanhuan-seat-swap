CREATE TABLE `seat_records` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`type` text NOT NULL,
	`from_area` text DEFAULT '' NOT NULL,
	`to_area` text DEFAULT '' NOT NULL,
	`price` text DEFAULT '' NOT NULL,
	`extra` text DEFAULT '' NOT NULL,
	`contact` text NOT NULL,
	`group_name` text DEFAULT '' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`artist` text NOT NULL,
	`session` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_seat_records_status_created_at` ON `seat_records` (`status`,`created_at`);