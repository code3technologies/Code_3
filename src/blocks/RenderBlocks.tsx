import { slimMedia } from '@/utilities/slimMedia'
import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'
import type { Locale } from '@/utilities/getLocale'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { FAQBlock } from './FAQ/Component'
import { ServicesBlock } from './Services/Component'
import { MissionAndValuesBlock } from './MissionAndValues/Component'
import { WhyWorkWithUsBlock } from './WhyWorkWithUs/Component'
import { WhyChooseUsAboutBlock } from './WhyChooseUsAbout/Component'
import { ContactUsBlock } from './ContactUs/Component'
import { AboutUsBannerBlock } from './AboutUsBanner/Component'
import { WhyChooseUsBlock } from './WhyChooseUs/Component'
import { CurrentOpeningsBlock } from './CurrentOpenings/Component'
import { CareersBlock } from './CareersBanner/Component'
import { TrustedBrandsBlock } from './TrustedBrands/Component'
import { CaseStudiesBlock } from './CaseStudies/Component'
import { PartnersDirectoryBlock } from './PartnersDirectory/Component'
import { QuickEnquiryBlock } from './QuickEnquiry/Component'
import { MeetingRoomAssessmentBlock } from './MeetingRoomAssessment/Component'
import { RequirementQuizBlock } from './RequirementQuiz/Component'
import { ServicesHeroBlock } from './ServicesHero/Component'
import { ServicesStepsBlock } from './ServicesSteps/Component'
import { ServiceDetailBannerBlock } from './ServiceDetailBanner/Component'
import { ServiceOverviewBlock } from './ServiceOverview/Component'
import { ServiceSolutionsBlock } from './ServiceSolutions/Components'
import { ServiceCatalogBlock } from './ServiceCatalog/Component'
import { StatsBlock } from './Stats/Component'
import { SLATableBlock } from './SLATable/Component'
import { QualificationBlock } from './Qualification/Component'
import { ComparisonTableBlock } from './ComparisonTable/Component'
import { LeadCaptureFormBlock } from './LeadCaptureForm/Component'
import { RelatedServicesBlock } from './RelatedServices/Component'
import { ServiceCoverageBlock } from './ServiceCoverage/Component'
import { DowntimeEstimatorBlock } from './DowntimeEstimator/Component'
import { AssuranceStripBlock } from './AssuranceStrip/Component'
import { ScopeChecklistBlock } from './ScopeChecklist/Component'
import { AccordionSectionBlock } from './AccordionSection/Component'
import { SpecComparisonTableBlock } from './SpecComparisonTable/Component'
import { ResultsShowcaseBlock } from './ResultsShowcase/Component'
import { ProcessTimelineBlock } from './ProcessTimeline/Component'
import { CoverageTableBlock } from './CoverageTable/Component'
import { PricingFactorsBlock } from './PricingFactors/Component'
import { RoomPanelDemoBlock } from './RoomPanelDemo/Component'
import { CategorizedIntegrationsBlock } from './CategorizedIntegrations/Component'
import { DeviceBrandShowcaseBlock } from './DeviceBrandShowcase/Component'
import { BrandDeviceGridBlock } from './BrandDeviceGrid/Component'
import { DeviceEnquiryBlock } from './DeviceEnquiry/Component'
import { ImageContentBlock } from './ImageContent/Component'
import { RoomSizeCardsBlock } from './RoomSizeCards/Component'
import { TestimonialsBlock } from './Testimonials/Component'
import { AccreditationsBlock } from './Accreditations/Component'
import { IndustriesBlock } from './Industries/Component'
import { DeliveryProcessBlock } from './DeliveryProcess/Component'
import { AboutTeaserBlock } from './AboutTeaser/Component'
import { BlogScrollBlock } from './BlogScroll/Component'
import { BusinessNeedsBlock } from './BusinessNeeds/Component'
import { SubServicesNavBlock } from './SubServicesNav/Component'
import { RoomClassificationBlock } from './RoomClassification/Component'
import { ScenarioFlowsBlock } from './ScenarioFlows/Component'
import { TransformationListBlock } from './TransformationList/Component'
import { RoomSizeEstimatorBlock } from './RoomSizeEstimator/Component'
import { ReactiveProactiveFlowBlock } from './ReactiveProactiveFlow/Component'
import { SetupEstimatorBlock } from './SetupEstimator/Component'
import { OfficeBlueprintBlock } from './OfficeBlueprint/Component'
import { IconFeatureGridBlock } from './IconFeatureGrid/Component'
import { DetailedFeatureGridBlock } from './DetailedFeatureGrid/Component'
import { PipelineFlowBlock } from './PipelineFlow/Component'
import { FeatureListBlock } from './FeatureList/Component'
import { SolutionRailBlock } from './SolutionRail/Component'
import { ChecklistCardBlock } from './ChecklistCard/Component'
import { EcosystemDiagramBlock } from './EcosystemDiagram/Component'
import { TileShowcaseBlock } from './TileShowcase/Component'
import { AlternatingTimelineBlock } from './AlternatingTimeline/Component'
import { FlowShowcaseBlock } from './FlowShowcase/Component'
import { SpecSheetBlock } from './SpecSheet/Component'
import { ParameterListBlock } from './ParameterList/Component'
import { ConceptBreakdownBlock } from './ConceptBreakdown/Component'
import { ZonedFlowBlock } from './ZonedFlow/Component'
import { PathCompareBlock } from './PathCompare/Component'
import { NetworkEstimatorBlock } from './NetworkEstimator/Component'
import { WiFiEstimatorBlock } from './WiFiEstimator/Component'
import { AVArchitectureFlowBlock } from './AVArchitectureFlow/Component'
import { AVCategorySpotlightBlock } from './AVCategorySpotlight/Component'
import { InternetRedundancyEstimatorBlock } from './InternetRedundancyEstimator/Component'
import { ProcessPhasesBlock } from './ProcessPhases/Component'
import { TeamConvergenceBlock } from './TeamConvergence/Component'
import { ServiceJourneyBlock } from './ServiceJourney/Component'
import { CustodyChainBlock } from './CustodyChain/Component'
import { DisplayEstimatorBlock } from './DisplayEstimator/Component'
import { TransformationFlowBlock } from './TransformationFlow/Component'
import { RoomSizeGuideBlock } from './RoomSizeGuide/Component'
import { SignageEstimatorBlock } from './SignageEstimator/Component'
import { CastingEstimatorBlock } from './CastingEstimator/Component'
import { VideoWallEstimatorBlock } from './VideoWallEstimator/Component'
import { ProjectorEstimatorBlock } from './ProjectorEstimator/Component'
import { PASystemEstimatorBlock } from './PASystemEstimator/Component'
import { BGMEstimatorBlock } from './BGMEstimator/Component'
import { CCTVEstimatorBlock } from './CCTVEstimator/Component'
import { AICameraEstimatorBlock } from './AICameraEstimator/Component'
import { FiberEstimatorBlock } from './FiberEstimator/Component'
import { LedWallEstimatorBlock } from './LedWallEstimator/Component'
import { ItOutsourcingEstimatorBlock } from './ItOutsourcingEstimator/Component'
import { AuditoriumEstimatorBlock } from './AuditoriumEstimator/Component'
import { Microsoft365EstimatorBlock } from './Microsoft365Estimator/Component'
import { CopilotEstimatorBlock } from './CopilotEstimator/Component'
import { Microsoft365MigrationEstimatorBlock } from './Microsoft365MigrationEstimator/Component'

interface BlockProps {
  disableInnerContainer?: boolean
  currentPage?: Page | null
  design?: 'modern'
  [key: string]: unknown
}

// White-background sections that take part in the Modern design style's
// alternating backgrounds.
const LIGHT_BLOCKS = new Set<string>([
  'iconFeatureGrid',
  'detailedFeatureGrid',
  'checklistCard',
  'coverageTable',
  'industries',
  'scopeChecklist',
  'serviceCoverage',
  'serviceCatalog',
  'trustedBrands',
  'caseStudies',
  'testimonials',
])

const blockComponents = {
  archive: ArchiveBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  formBlock: FormBlock,
  mediaBlock: MediaBlock,
  faq: FAQBlock,
  services: ServicesBlock,
  missionAndValues: MissionAndValuesBlock,
  whyWorkWithUs: WhyWorkWithUsBlock,
  whyChooseUsAbout: WhyChooseUsAboutBlock,
  whyChooseUs: WhyChooseUsBlock,
  contactUs: ContactUsBlock,
  careers: CareersBlock,
  aboutUsBanner: AboutUsBannerBlock,
  trustedBrands: TrustedBrandsBlock,
  caseStudies: CaseStudiesBlock,
  partnersDirectory: PartnersDirectoryBlock,
  quickEnquiry: QuickEnquiryBlock,
  meetingRoomAssessment: MeetingRoomAssessmentBlock,
  requirementQuiz: RequirementQuizBlock,
  currentOpenings: CurrentOpeningsBlock,
  serviceSolutions: ServiceSolutionsBlock,
  servicesHero: ServicesHeroBlock,
  servicesSteps: ServicesStepsBlock,
  serviceDetailBanner: ServiceDetailBannerBlock,
  serviceOverview: ServiceOverviewBlock,
  serviceCatalog: ServiceCatalogBlock,
  stats: StatsBlock,
  slaTable: SLATableBlock,
  qualification: QualificationBlock,
  comparisonTable: ComparisonTableBlock,
  leadCaptureForm: LeadCaptureFormBlock,
  relatedServices: RelatedServicesBlock,
  serviceCoverage: ServiceCoverageBlock,
  downtimeEstimator: DowntimeEstimatorBlock,
  assuranceStrip: AssuranceStripBlock,
  scopeChecklist: ScopeChecklistBlock,
  accordionSection: AccordionSectionBlock,
  specComparisonTable: SpecComparisonTableBlock,
  roomPanelDemo: RoomPanelDemoBlock,
  categorizedIntegrations: CategorizedIntegrationsBlock,
  deviceBrandShowcase: DeviceBrandShowcaseBlock,
  brandDeviceGrid: BrandDeviceGridBlock,
  deviceEnquiry: DeviceEnquiryBlock,
  imageContent: ImageContentBlock,
  roomSizeCards: RoomSizeCardsBlock,
  testimonials: TestimonialsBlock,
  accreditations: AccreditationsBlock,
  industries: IndustriesBlock,
  deliveryProcess: DeliveryProcessBlock,
  aboutTeaser: AboutTeaserBlock,
  blogScroll: BlogScrollBlock,
  businessNeeds: BusinessNeedsBlock,
  subServicesNav: SubServicesNavBlock,
  roomClassification: RoomClassificationBlock,
  scenarioFlows: ScenarioFlowsBlock,
  transformationList: TransformationListBlock,
  roomSizeEstimator: RoomSizeEstimatorBlock,
  reactiveProactiveFlow: ReactiveProactiveFlowBlock,
  setupEstimator: SetupEstimatorBlock,
  officeBlueprint: OfficeBlueprintBlock,
  iconFeatureGrid: IconFeatureGridBlock,
  detailedFeatureGrid: DetailedFeatureGridBlock,
  pipelineFlow: PipelineFlowBlock,
  featureList: FeatureListBlock,
  solutionRail: SolutionRailBlock,
  checklistCard: ChecklistCardBlock,
  ecosystemDiagram: EcosystemDiagramBlock,
  tileShowcase: TileShowcaseBlock,
  alternatingTimeline: AlternatingTimelineBlock,
  flowShowcase: FlowShowcaseBlock,
  specSheet: SpecSheetBlock,
  parameterList: ParameterListBlock,
  conceptBreakdown: ConceptBreakdownBlock,
  zonedFlow: ZonedFlowBlock,
  pathCompare: PathCompareBlock,
  networkEstimator: NetworkEstimatorBlock,
  wifiEstimator: WiFiEstimatorBlock,
  avArchitectureFlow: AVArchitectureFlowBlock,
  avCategorySpotlight: AVCategorySpotlightBlock,
  internetRedundancyEstimator: InternetRedundancyEstimatorBlock,
  processPhases: ProcessPhasesBlock,
  teamConvergence: TeamConvergenceBlock,
  serviceJourney: ServiceJourneyBlock,
  custodyChain: CustodyChainBlock,
  displayEstimator: DisplayEstimatorBlock,
  transformationFlow: TransformationFlowBlock,
  roomSizeGuide: RoomSizeGuideBlock,
  signageEstimator: SignageEstimatorBlock,
  castingEstimator: CastingEstimatorBlock,
  videoWallEstimator: VideoWallEstimatorBlock,
  projectorEstimator: ProjectorEstimatorBlock,
  paSystemEstimator: PASystemEstimatorBlock,
  bgmEstimator: BGMEstimatorBlock,
  cctvEstimator: CCTVEstimatorBlock,
  aiCameraEstimator: AICameraEstimatorBlock,
  fiberEstimator: FiberEstimatorBlock,
  ledWallEstimator: LedWallEstimatorBlock,
  itOutsourcingEstimator: ItOutsourcingEstimatorBlock,
  microsoft365Estimator: Microsoft365EstimatorBlock,
  copilotEstimator: CopilotEstimatorBlock,
  microsoft365MigrationEstimator: Microsoft365MigrationEstimatorBlock,
  auditoriumEstimator: AuditoriumEstimatorBlock,
  resultsShowcase: ResultsShowcaseBlock,
  processTimeline: ProcessTimelineBlock,
  coverageTable: CoverageTableBlock,
  pricingFactors: PricingFactorsBlock,
}

function slimCurrentPage(page: Page | null | undefined): Page | null {
  if (!page) return null
  const parent = (page as unknown as { parentService?: string | { id: string; slug?: string | null; title?: string | null } | null })
    .parentService
  return {
    id: page.id,
    slug: page.slug,
    title: page.title,
    serviceCategory: page.serviceCategory,
    designStyle: page.designStyle,
    parentService:
      parent && typeof parent === 'object' ? { id: parent.id, slug: parent.slug, title: parent.title } : (parent ?? null),
  } as unknown as Page
}

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
  currentPage?: Page | null
  locale?: Locale
}> = (props) => {
  const { locale } = props
  // Strip media docs to the fields components use before they reach client
  // components (see slimMedia). One shared cache keeps repeated references
  // identical so the payload can still de-duplicate them.
  const seen = new WeakMap<object, unknown>()
  const blocks = slimMedia(props.blocks, seen)
  // Blocks only read a few page-level fields (id, parentService,
  // serviceCategory, designStyle). Passing the whole page doc serialized the
  // entire layout into the client payload once per client block (60+ KB each
  // on long service pages), so hand them a slim copy instead.
  const currentPage = slimCurrentPage(props.currentPage)

  const hasBlocks = blocks && Array.isArray(blocks) && blocks.length > 0

  if (hasBlocks) {
    // "Modern" design style (page setting): consecutive light sections
    // alternate white / soft grey and get more vertical space. Coloured
    // sections (banner, stats, CTA, etc.) are left as they are and reset
    // the alternation. Styles live in globals.css under [data-design].
    const modern = currentPage?.designStyle === 'modern'
    let lightRun = 0

    const content = blocks.map((block, index) => {
      const { blockType } = block

      if (blockType && blockType in blockComponents) {
        const Block = blockComponents[blockType] as React.ComponentType<BlockProps>

        if (Block) {
          const isLight = modern && LIGHT_BLOCKS.has(blockType)
          const tone = isLight ? (lightRun++ % 2 === 1 ? 'alt' : 'base') : undefined
          if (modern && !isLight) lightRun = 0
          return (
            <div className="" key={index} data-block={modern ? blockType : undefined} data-tone={tone}>
              <Block
                {...block}
                blockId={(block as any).blockId}
                disableInnerContainer={true}
                currentPage={currentPage}
                locale={locale}
                design={modern ? 'modern' : undefined}
              />
            </div>
          )
        }
      }
      return null
    })

    return modern ? <div data-design="modern">{content}</div> : <Fragment>{content}</Fragment>
  }

  return null
}
