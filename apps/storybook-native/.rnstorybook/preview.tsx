import type { ReactNode } from "react";
import type { Preview } from "@storybook/react";
import { TamaguiProvider, View, YStack } from "tamagui";

import { createOnDeviceStorybookTamaguiConfig } from "../../../src/tamagui.config.js";
import { fixtureVoice } from "../../../src/voice/fixtures.js";
import { VoiceProvider } from "../../../src/voice/index.js";

// On-device mirror of the web .storybook/preview.tsx: same decorator
// shape and the same theme global, but the config comes from the
// on-device factory — the web combined config registers CSS-variable
// font stacks that are invalid on native (see the factory's comment in
// src/tamagui.config.ts). One process-wide config either way: Tamagui
// cannot swap brand configs at runtime (spudly/eciperay#149).
const config = createOnDeviceStorybookTamaguiConfig();

type DecoratorContextLike = {
  globals: Record<string, unknown>;
  parameters: Record<string, unknown>;
  title: string;
};

function resolveThemeName(context: DecoratorContextLike): string {
  return (context.globals.theme as string | undefined) ?? "light";
}

function resolveFrame(context: DecoratorContextLike): { viewport: string; frameHeight: number } {
  const toolbarViewport = context.globals.dsViewport as string | undefined;
  const viewport =
    toolbarViewport ?? (context.parameters.dsViewport as string | undefined) ?? "phone";
  // Same toolbar-owns-the-frame rule as the web preview: a
  // dsViewportHeight pin applies only to the no-toolbar default.
  const frameHeight = toolbarViewport
    ? toolbarViewport === "shortPhone"
      ? 430
      : 844
    : ((context.parameters.dsViewportHeight as number | undefined) ??
      (viewport === "shortPhone" ? 430 : 844));
  return { viewport, frameHeight };
}

function frameWidthFor(viewport: string): number | "100%" {
  if (viewport === "desktop") return 1280;
  if (viewport === "wide") return 1024;
  if (viewport === "full") return "100%";
  return 430;
}

function renderStoryFrame(frame: {
  isPage: boolean;
  viewport: string;
  frameHeight: number;
  children: ReactNode;
}) {
  const { isPage, viewport, frameHeight, children } = frame;
  if (isPage) {
    // Page stories (#668): the same bounded frame as the web
    // preview, no padded wrapper — native renders keep
    // their previous dimensions (430×844 phone, 1024×844
    // AppShellPage, 1024×900 PublicRecipePage).
    return (
      <YStack flex={1} backgroundColor="$background">
        <View
          width={frameWidthFor(viewport)}
          maxWidth="100%"
          height={frameHeight}
          position="relative"
        >
          {children}
        </View>
      </YStack>
    );
  }
  return (
    <YStack flex={1} backgroundColor="$background" padding={24}>
      {children}
    </YStack>
  );
}

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Design-system theme (brand + color scheme)",
      defaultValue: "light",
    },
    // #668: same viewport resolution as the web preview — toolbar
    // global first, then the story's dsViewport parameter, then the
    // phone preset — so native page-story captures keep the bounded
    // frames the stories' removed local Viewport helpers set.
    dsViewport: {
      description: "Story viewport (frame width for page stories)",
    },
  },
  decorators: [
    (Story, context) => {
      const themeName = resolveThemeName(context);
      const { viewport, frameHeight } = resolveFrame(context);
      return (
        <TamaguiProvider key={themeName} config={config} defaultTheme={themeName}>
          <VoiceProvider voice={fixtureVoice}>
            {renderStoryFrame({
              isPage: context.title.startsWith("Pages/"),
              viewport,
              frameHeight,
              children: <Story />,
            })}
          </VoiceProvider>
        </TamaguiProvider>
      );
    },
  ],
};

export default preview;
