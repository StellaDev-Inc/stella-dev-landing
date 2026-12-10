import PlatformOverview from './PlatformOverview';
import PolsonStory from './PolsonStory';
import StoryReel from './StoryReel';

export default function Services() {
  return <div id="services">
    <PlatformOverview />
    <StoryReel audience="personal" />
    <StoryReel audience="enterprise" />
    <PolsonStory />
  </div>;
}
