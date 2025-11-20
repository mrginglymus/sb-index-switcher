import React from "react";
import { addons, types, type API } from "storybook/manager-api";
import {
  IconButton,
  TooltipLinkList,
  WithTooltip,
} from "storybook/internal/components";
const ADDON_ID = "index-switcheroo";
const TOOL_ID = `${ADDON_ID}/switcher`;

const IndexSwitcher = ({ api }: { api: API }) => {
  const [activeIndex, setActiveIndex] = React.useState<"default" | "alt">(
    "default",
  );

  React.useEffect(() => {
    api.experimental_setFilter(ADDON_ID, (idx) => {
      const isAlt = idx.id.endsWith(":alt");
      return activeIndex === "alt" ? isAlt : !isAlt;
    });
  }, [activeIndex]);

  return (
    <WithTooltip
      placement="bottom"
      tooltip={({ onHide }) => (
        <TooltipLinkList
          links={(["default", "alt"] as const).map((idx) => ({
            key: idx,
            id: idx,
            title: idx,
            active: idx === activeIndex,
            onClick() {
              setActiveIndex(idx);
              onHide();
            },
          }))}
        />
      )}
    >
      <IconButton title="Switch index">{activeIndex}</IconButton>
    </WithTooltip>
  );
};

addons.register(ADDON_ID, (api) => {
  addons.add(TOOL_ID, {
    type: types.TOOL,
    title: "Index Switcher",
    render: () => <IndexSwitcher api={api} />,
  });
});
