CREATE TABLE `library_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`media_id` text NOT NULL,
	`media_type` text NOT NULL,
	`revision` text NOT NULL,
	`added` integer NOT NULL,
	`updated` integer NOT NULL,
	`search_text` text NOT NULL,
	`archived` integer DEFAULT false NOT NULL,
	`rating` real,
	`progress` real,
	`total` real,
	`season` integer,
	`completed` integer DEFAULT false NOT NULL,
	`tags` text DEFAULT '' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`ownership` text DEFAULT '' NOT NULL,
	`store` text DEFAULT '' NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`owner_id`,`media_id`,`media_type`) REFERENCES `media_items`(`owner_id`,`id`,`media_type`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "rating_range" CHECK(rating between 0 and 10),
	CONSTRAINT "progress_range" CHECK((progress is null or progress >= 0) and (total is null or total > 0) and (total is null or progress is null or progress <= total))
);
--> statement-breakpoint
CREATE INDEX `library_by_owner` ON `library_entries` (`owner_id`,`archived`,`added`);--> statement-breakpoint
CREATE INDEX `library_by_type` ON `library_entries` (`owner_id`,`media_type`,`archived`,`added`);--> statement-breakpoint
CREATE UNIQUE INDEX `library_entries_owner_id_id_media_type_unique` ON `library_entries` (`owner_id`,`id`,`media_type`);--> statement-breakpoint
CREATE UNIQUE INDEX `library_entries_owner_id_media_id_unique` ON `library_entries` (`owner_id`,`media_id`);--> statement-breakpoint
CREATE TABLE `media_external_ids` (
	`media_id` text NOT NULL,
	`provider` text NOT NULL,
	`namespace` text NOT NULL,
	`external_id` text NOT NULL,
	PRIMARY KEY(`media_id`, `provider`, `namespace`, `external_id`),
	FOREIGN KEY (`media_id`) REFERENCES `media_items`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `external_lookup` ON `media_external_ids` (`provider`,`namespace`,`external_id`);--> statement-breakpoint
CREATE TABLE `library_group_types` (
	`owner_id` text NOT NULL,
	`group_id` text NOT NULL,
	`media_type` text NOT NULL,
	PRIMARY KEY(`owner_id`, `group_id`, `media_type`),
	FOREIGN KEY (`owner_id`,`group_id`) REFERENCES `library_groups`(`owner_id`,`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "scope_type" CHECK(media_type in ('game','movie','anime','animation','tv'))
);
--> statement-breakpoint
CREATE TABLE `library_groups` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`kind` text NOT NULL,
	`name` text NOT NULL,
	`name_key` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`color` text NOT NULL,
	`icon` text DEFAULT '' NOT NULL,
	`position` integer NOT NULL,
	`revision` text NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "group_kind" CHECK(kind in ('category','collection'))
);
--> statement-breakpoint
CREATE INDEX `group_order` ON `library_groups` (`owner_id`,`kind`,`position`);--> statement-breakpoint
CREATE UNIQUE INDEX `library_groups_owner_id_id_unique` ON `library_groups` (`owner_id`,`id`);--> statement-breakpoint
CREATE UNIQUE INDEX `library_groups_owner_id_kind_name_key_unique` ON `library_groups` (`owner_id`,`kind`,`name_key`);--> statement-breakpoint
CREATE TABLE `media_items` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`media_type` text NOT NULL,
	`source` text DEFAULT 'manual' NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`genre` text DEFAULT '' NOT NULL,
	`edition` text DEFAULT '' NOT NULL,
	`region` text DEFAULT '' NOT NULL,
	`release_date` text DEFAULT '' NOT NULL,
	`link` text DEFAULT '' NOT NULL,
	`artwork` text DEFAULT '' NOT NULL,
	`developer` text DEFAULT '' NOT NULL,
	`publisher` text DEFAULT '' NOT NULL,
	`platform` text DEFAULT '' NOT NULL,
	`director` text DEFAULT '' NOT NULL,
	`cast_names` text DEFAULT '' NOT NULL,
	`studio` text DEFAULT '' NOT NULL,
	`airing` text DEFAULT '' NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "media_kind" CHECK(media_type in ('game','movie','anime','animation','tv')),
	CONSTRAINT "media_title" CHECK(length(trim(title)) between 1 and 180)
);
--> statement-breakpoint
CREATE INDEX `media_owner_title` ON `media_items` (`owner_id`,`title`);--> statement-breakpoint
CREATE UNIQUE INDEX `media_items_owner_id_id_media_type_unique` ON `media_items` (`owner_id`,`id`,`media_type`);--> statement-breakpoint
CREATE TABLE `library_memberships` (
	`owner_id` text NOT NULL,
	`entry_id` text NOT NULL,
	`group_id` text NOT NULL,
	`media_type` text NOT NULL,
	`source` text DEFAULT 'manual' NOT NULL,
	PRIMARY KEY(`owner_id`, `entry_id`, `group_id`, `source`),
	FOREIGN KEY (`owner_id`,`entry_id`,`media_type`) REFERENCES `library_entries`(`owner_id`,`id`,`media_type`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`owner_id`,`group_id`) REFERENCES `library_groups`(`owner_id`,`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`owner_id`,`group_id`,`media_type`) REFERENCES `library_group_types`(`owner_id`,`group_id`,`media_type`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `members_by_group` ON `library_memberships` (`owner_id`,`group_id`,`media_type`);