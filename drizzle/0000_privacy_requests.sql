CREATE TABLE `privacy_requests` (
	`email` text NOT NULL,
	`request_type` text NOT NULL,
	`received_at` integer NOT NULL,
	PRIMARY KEY(`email`, `request_type`)
);
