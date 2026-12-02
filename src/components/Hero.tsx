import styled from 'styled-components';
import { Github, Mail } from 'lucide-react';
import { roles, aboutDescription, contacts } from '../data/siteData';
import { typo } from '../styles/typography';

const HeroSection = styled.section`
  padding: calc(${({ theme }) => theme.layout.sectionPadY} + 2rem) ${({ theme }) => theme.layout.sectionPadX} 3rem;

  @media (max-width: 768px) {
    padding-top: calc(${({ theme }) => theme.layout.sectionPadYSm} + 2rem);
    padding-bottom: 1.5rem;
  }

  @media (max-width: 480px) {
    padding-left: ${({ theme }) => theme.layout.sectionPadXSm};
    padding-right: ${({ theme }) => theme.layout.sectionPadXSm};
  }
`;

const HeroInner = styled.div`
  max-width: ${({ theme }) => theme.layout.maxWidth};
  margin: 0 auto;
  display: grid;
  /* Same columns as the sections below, so the bio and every list start on one line. */
  grid-template-columns: 200px minmax(0, 1fr);
  gap: ${({ theme }) => theme.spacing['2xl']};
  align-items: start;

  @media (max-width: 899px) {
    grid-template-columns: 1fr;
    gap: ${({ theme }) => theme.spacing['2xl']};
  }
`;

const PhotoCol = styled.div`
  width: 200px;

  @media (max-width: 899px) {
    width: 180px;
    /* Single-column layout: centre the photo instead of leaving it stuck to the left edge. */
    justify-self: center;
  }

  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const ProfileImage = styled.img`
  width: 100%;
  /* Reserve the photo's height before it loads, so /#section links from other pages land on target. */
  aspect-ratio: 540 / 960;
  object-fit: cover;
  display: block;
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const Box = styled.div`
  ${typo('caption')}
  width: 100%;
  padding: 6px 0;
  text-align: center;
  color: ${({ theme }) => theme.colors.textMuted};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const QuickLinks = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const QuickLink = styled(Box).attrs({ as: 'a' })`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: color ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.text};
    border-color: ${({ theme }) => theme.colors.borderHover};
  }
`;

const BioCol = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xl};
  max-width: 720px;
  min-width: 0;
`;

const HeroName = styled.h1`
  ${typo('display')}
  color: ${({ theme }) => theme.colors.text};
`;

const HeroPosition = styled.p`
  ${typo('small')}
  color: ${({ theme }) => theme.colors.textMuted};
  margin-top: ${({ theme }) => theme.spacing.sm};
`;

const Rule = styled.span`
  display: block;
  width: 32px;
  height: 2px;
  margin-top: ${({ theme }) => theme.spacing.lg};
  background: ${({ theme }) => theme.colors.primary};
`;

const BioParagraph = styled.p`
  font-size: clamp(1.125rem, 1rem + 0.45vw, 1.375rem);
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: -0.015em;
  color: ${({ theme }) => theme.colors.text};
  max-width: 32ch;
  word-break: keep-all;
`;

const Interests = styled.ul`
  ${typo('small')}
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 2px 0;
  color: ${({ theme }) => theme.colors.textMuted};

  li:not(:last-child)::after {
    content: '/';
    margin: 0 0.6em;
    color: ${({ theme }) => theme.colors.textDim};
  }
`;

const BlockLabel = styled.p`
  ${typo('caption')}
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.textDim};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

const RolesGrid = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: ${({ theme }) => theme.spacing.xl};

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const Role = styled.li`
  ${typo('small')}
  color: ${({ theme }) => theme.colors.text};
  padding: ${({ theme }) => theme.spacing.sm} 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const researchInterests = ['HCI', 'AI Design', 'Voice Interaction', 'Generative AI', 'Medical AI', 'Game Development', 'UX Research'];

export const Hero = () => (
  <HeroSection id="hero">
    <HeroInner>
      <PhotoCol>
        <ProfileImage src="/jw_profile.webp" alt="Jungwon Park" width={540} height={960} />
        <Box>KAIST, 2022–</Box>
        <QuickLinks>
          <QuickLink href="https://github.com/ksiwon" target="_blank" rel="noopener noreferrer">
            <Github size={12} /> GitHub
          </QuickLink>
          <QuickLink href={`mailto:${contacts.email}`}>
            <Mail size={12} /> Email
          </QuickLink>
        </QuickLinks>
      </PhotoCol>

      <BioCol>
        <div>
          <HeroName>Jungwon Park</HeroName>
          <HeroPosition>Industrial Design &amp; School of Computing, KAIST</HeroPosition>
          <Rule aria-hidden="true" />
        </div>

        <BioParagraph>{aboutDescription}</BioParagraph>

        <div>
          <BlockLabel>Interests</BlockLabel>
          <Interests>
            {researchInterests.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </Interests>
        </div>

        <div>
          <BlockLabel>Roles</BlockLabel>
          <RolesGrid>
            {roles.map((role) => (
              <Role key={role.title}>{role.title}</Role>
            ))}
          </RolesGrid>
        </div>
      </BioCol>
    </HeroInner>
  </HeroSection>
);
