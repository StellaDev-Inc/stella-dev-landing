import PlatformOverview from './PlatformOverview';
import StoryReel from './StoryReel';

export default function Services() {
  return <>
    <PlatformOverview />
    <StoryReel audience="personal" />
    <StoryReel audience="enterprise" />
  </>;
}
