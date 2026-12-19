"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { IconLink } from "@/components/ui/IconLink";
import { CameraIcon, SearchIcon } from "@/components/ui/icons";
import { TodayDate } from "@/components/shell/TodayDate";
import { BackupNudge } from "./BackupNudge";
import { CatchUpSection } from "./CatchUpSection";
import { TodayLogCard } from "./TodayLogCard";
import { TodayReminders } from "./TodayReminders";

export function TodayScreen() {
  return (
    <>
      <PageHeader
        title="Today"
        subtitle={<TodayDate />}
        action={
          <div className="-mr-2 flex">
            <IconLink href="/search" label="Search">
              <SearchIcon />
            </IconLink>
            <IconLink href="/capture" label="Quick capture">
              <CameraIcon />
            </IconLink>
          </div>
        }
      />
      <div className="mb-10">
        <TodayLogCard />
      </div>
      <TodayReminders />
      <CatchUpSection />
      <BackupNudge />
    </>
  );
}
