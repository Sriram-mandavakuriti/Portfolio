CREATE TABLE `contact_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`email` varchar(320) NOT NULL,
	`subject` varchar(180) NOT NULL,
	`message` text NOT NULL,
	`status` enum('new','read','archived') NOT NULL DEFAULT 'new',
	`sourceHash` varchar(64),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `contact_messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `portfolio_content` (
	`id` int NOT NULL,
	`document` longtext NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portfolio_content_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `portfolio_files` (
	`id` varchar(80) NOT NULL,
	`originalName` varchar(255) NOT NULL,
	`objectKey` varchar(255) NOT NULL,
	`category` enum('resume','certificate','profile','supporting') NOT NULL,
	`mimeType` varchar(120) NOT NULL,
	`sizeBytes` int NOT NULL,
	`visibility` enum('private','public') NOT NULL DEFAULT 'private',
	`status` enum('pending','ready') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `portfolio_files_id` PRIMARY KEY(`id`),
	CONSTRAINT `portfolio_files_objectKey_unique` UNIQUE(`objectKey`)
);
