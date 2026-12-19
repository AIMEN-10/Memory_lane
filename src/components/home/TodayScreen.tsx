"use client";

import { Section } from "@/components/ui/Section";
import { IconLink } from "@/components/ui/IconLink";
import { CameraIcon, SearchIcon } from "@/components/ui/icons";
import { Greeting } from "./Greeting";
import { BackupNudge } from "./BackupNudge";
import { CatchUpSection } from "./CatchUpSection";
import { MoodWeek } from "./MoodWeek";
import { QuickActions } from "./QuickActions";
import { RecentActivity } from "./RecentActivity";
import { StatTiles } from "./StatTiles";
import { TodayLogCard } from "./TodayLogCard";
import { TodayReminders } from "./TodayReminders";

export function TodayScreen() {
  return (
    <>
      <Greeting
        action={
          <div className="flex gap-2">
            <IconLink href="/search" label="Search" className="!rounded-full bg-surface shadow-soft">
              <SearchIcon />
            </IconLink>
            <IconLink href="/capture" label="Quick capture" className="!rounded-full bg-surface shadow-soft">
              <CameraIcon />
            </IconLink>
          </div>
        }
      />
      <TodayLogCard />
      <div className="mt-6 animate-rise" style={{ animationDelay: "90ms" }}>
        <StatTiles />
      </div>
      <Section title="Quick add" index={2}>
        <div className="mt-3">
          <QuickActions />
        </div>
      </Section>
      <Section title="Last 7 days" index={3}>
        <div className="mt-3">
          <MoodWeek />
        </div>
      </Section>
      <TodayReminders />
      <CatchUpSection />
      <Section title="Recent">
        <RecentActivity />
      </Section>
      <BackupNudge />
    </>
  );
}
