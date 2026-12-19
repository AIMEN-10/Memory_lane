import type { ComponentType, SVGProps } from "react";
import type { NavId } from "@/lib/nav";
import {
  BellIcon,
  CameraIcon,
  DreamsIcon,
  GridIcon,
  LogIcon,
  MicIcon,
  MoreIcon,
  PeopleIcon,
  SearchIcon,
  SettingsIcon,
  TodayIcon,
} from "@/components/ui/icons";

/** Kept out of the client-only TabBar file so server pages (like More) can use it too. */
export const NAV_ICONS: Record<NavId, ComponentType<SVGProps<SVGSVGElement>>> = {
  home: TodayIcon,
  people: PeopleIcon,
  log: LogIcon,
  reminders: BellIcon,
  more: MoreIcon,
  dreams: DreamsIcon,
  capture: CameraIcon,
  recorder: MicIcon,
  library: GridIcon,
  search: SearchIcon,
  settings: SettingsIcon,
};
