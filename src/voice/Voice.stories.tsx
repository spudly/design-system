import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../widgets/data/Text.js";
import { Col } from "../widgets/layout/Col.js";

import { fixtureVoice, fixtureVoicePseudoLocale } from "./fixtures.js";
import { VoiceProvider, useVoice } from "./Voice.js";

const meta: Meta<typeof VoiceProvider> = {
  title: "Voice/VoiceProvider",
  component: VoiceProvider,
};

export default meta;
type Story = StoryObj<typeof VoiceProvider>;

/**
 * A stand-in consumer: it renders no copy of its own — every
 * string it shows is read from the voice object the provider
 * supplies, exactly as the shared views read theirs (#539).
 */
function VoiceProbe() {
  const voice = useVoice();
  return (
    <Col gap="s">
      <Text>
        {voice.common.saveLabel} · {voice.common.cancelLabel} · {voice.common.deleteLabel}
      </Text>
      <Text variant="hint">{voice.common.loadingLabel}</Text>
    </Col>
  );
}

export const FixtureVoice: Story = {
  render: () => (
    <Col maxWidth={430} p="l">
      <VoiceProvider voice={fixtureVoice}>
        <VoiceProbe />
      </VoiceProvider>
    </Col>
  ),
};

/** The pseudo-locale fixture voice: the same slots, transformed, so layout stress renders from the same probe. */
export const PseudoLocaleVoice: Story = {
  render: () => (
    <Col maxWidth={430} p="l">
      <VoiceProvider voice={fixtureVoicePseudoLocale}>
        <VoiceProbe />
      </VoiceProvider>
    </Col>
  ),
};
