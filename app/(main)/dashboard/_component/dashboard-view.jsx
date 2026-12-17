"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  BriefcaseIcon,
  LineChart,
  TrendingUp,
  TrendingDown,
  Brain,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import StatCard from "@/components/stat-card";

const DashboardView = ({ insights }) => {
  // Transform salary data for the chart
  const salaryData = insights.salaryRanges.map((range) => ({
    name: range.role,
    min: range.min / 1000,
    max: range.max / 1000,
    median: range.median / 1000,
  }));

  const getDemandLevelColor = (level) => {
    switch (level.toLowerCase()) {
      case "high":
        return "bg-emerald-400";
      case "medium":
        return "bg-primary";
      case "low":
        return "bg-rose-500";
      default:
        return "bg-muted-foreground";
    }
  };

  const getMarketOutlookInfo = (outlook) => {
    switch (outlook.toLowerCase()) {
      case "positive":
        return { icon: TrendingUp, color: "text-emerald-400" };
      case "neutral":
        return { icon: LineChart, color: "text-primary" };
      case "negative":
        return { icon: TrendingDown, color: "text-rose-500" };
      default:
        return { icon: LineChart, color: "text-muted-foreground" };
    }
  };

  const outlook = getMarketOutlookInfo(insights.marketOutlook);

  // Format dates using date-fns
  const lastUpdatedDate = format(new Date(insights.lastUpdated), "dd/MM/yyyy");
  const nextUpdateDistance = formatDistanceToNow(
    new Date(insights.nextUpdate),
    { addSuffix: true }
  );

  return (
    <div className="space-y-6">
      <div className="reveal flex items-center gap-3">
        <Badge variant="outline">Last updated · {lastUpdatedDate}</Badge>
        <span className="font-mono text-[11px] text-muted-foreground">
          Next update {nextUpdateDistance}
        </span>
      </div>

      {/* Market Overview Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          index={0}
          label="Market outlook"
          value={insights.marketOutlook}
          icon={outlook.icon}
          hint="Overall direction of the industry"
        />

        <StatCard
          index={1}
          label="Industry growth"
          value={`${insights.growthRate.toFixed(1)}%`}
          icon={TrendingUp}
        >
          <Progress value={insights.growthRate} className="mt-4" />
        </StatCard>

        <StatCard
          index={2}
          label="Demand level"
          value={insights.demandLevel}
          icon={BriefcaseIcon}
        >
          <div
            className={`mt-4 h-2 w-full rounded-full ${getDemandLevelColor(
              insights.demandLevel
            )}`}
          />
        </StatCard>

        <StatCard index={3} label="Top skills" icon={Brain}>
          <div className="flex flex-wrap gap-1.5">
            {insights.topSkills.map((skill) => (
              <Badge key={skill} variant="secondary">
                {skill}
              </Badge>
            ))}
          </div>
        </StatCard>
      </div>

      {/* Salary Ranges Chart */}
      <Card className="reveal delay-3">
        <CardHeader>
          <CardTitle className="font-display text-2xl font-medium">
            Salary ranges by role
          </CardTitle>
          <CardDescription>
            Minimum, median and maximum salaries (in thousands)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salaryData} barGap={4}>
                <CartesianGrid
                  strokeDasharray="3 6"
                  stroke="hsl(var(--border))"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "hsl(var(--foreground) / 0.05)" }}
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-xl border bg-popover p-3 shadow-xl">
                          <p className="font-display font-medium">{label}</p>
                          {payload.map((item) => (
                            <p
                              key={item.name}
                              className="font-mono text-xs text-muted-foreground"
                            >
                              {item.name}: ${item.value}K
                            </p>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="min"
                  fill="hsl(var(--chart-2))"
                  name="Min Salary (K)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="median"
                  fill="hsl(var(--primary))"
                  name="Median Salary (K)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="max"
                  fill="hsl(var(--chart-3))"
                  name="Max Salary (K)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Industry Trends */}
      <div className="reveal delay-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-2xl font-medium">
              Key industry trends
            </CardTitle>
            <CardDescription>
              Current trends shaping the industry
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {insights.keyTrends.map((trend, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="mt-0.5 font-mono text-xs text-primary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{trend}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-2xl font-medium">
              Recommended skills
            </CardTitle>
            <CardDescription>Skills to consider developing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {insights.recommendedSkills.map((skill) => (
                <Badge
                  key={skill}
                  variant="outline"
                  className="px-3 py-1 text-xs hover:border-primary/60"
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardView;
