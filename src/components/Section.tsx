import type { ReactNode } from 'react';
import styled from 'styled-components';
import { typo } from '../styles/typography';

export const Section = styled.section`
  padding: ${({ theme }) => theme.layout.sectionPadY} ${({ theme }) => theme.layout.sectionPadX};
  /* Keep the section title clear of the fixed navbar when jumped to via /#id. */
  scroll-margin-top: 56px;

  @media (max-width: 768px) {
    padding-top: ${({ theme }) => theme.layout.sectionPadYSm};
    padding-bottom: ${({ theme }) => theme.layout.sectionPadYSm};
  }

  @media (max-width: 480px) {
    padding-left: ${({ theme }) => theme.layout.sectionPadXSm};
    padding-right: ${({ theme }) => theme.layout.sectionPadXSm};
  }
`;

export const Container = styled.div`
  max-width: ${({ theme }) => theme.layout.maxWidth};
  margin: 0 auto;
`;

export const SectionTitle = styled.h2`
  ${typo('title')}
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: ${({ theme }) => theme.spacing.xl};
`;

/** Hairline-separated list used by every section. */
export const List = styled.div`
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

/* ─── Home sections: label column on the left, content on the right ─── */

const SPLIT = '@media (min-width: 900px)';

const SplitSectionRoot = styled(Section)`
  padding-top: 4.5rem;
  padding-bottom: 4.5rem;

  @media (max-width: 768px) {
    padding-top: 3rem;
    padding-bottom: 3rem;
  }
`;

const SplitGrid = styled(Container)`
  ${SPLIT} {
    display: grid;
    grid-template-columns: 200px minmax(0, 1fr);
    gap: ${({ theme }) => theme.spacing['2xl']};
    align-items: start;
  }
`;

const Aside = styled.div`
  display: flex;
  align-items: baseline;
  gap: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.lg};

  ${SPLIT} {
    position: sticky;
    top: 96px;
    flex-direction: column;
    gap: ${({ theme }) => theme.spacing.sm};
    margin-bottom: 0;
    /* Line the title up with the first row's text, just under the list's top rule. */
    padding-top: ${({ theme }) => theme.spacing.lg};
  }
`;

const Index = styled.span`
  ${typo('caption')}
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.colors.primary};
`;

const AsideTitle = styled.h2`
  ${typo('title')}
  color: ${({ theme }) => theme.colors.text};
`;

const AsideNote = styled.p`
  ${typo('caption')}
  color: ${({ theme }) => theme.colors.textDim};
  max-width: 180px;

  @media (max-width: 899px) {
    display: none;
  }
`;

const Body = styled.div`
  min-width: 0;
`;

interface SplitSectionProps {
  id: string;
  index: string;
  title: string;
  /** One short line under the title on wide screens. */
  note?: string;
  children: ReactNode;
}

/** A home-page section: numbered label on the left (sticky on wide screens), content on the right. */
export const SplitSection = ({ id, index, title, note, children }: SplitSectionProps) => (
  <SplitSectionRoot id={id}>
    <SplitGrid>
      <Aside>
        <Index>{index}</Index>
        <AsideTitle>{title}</AsideTitle>
        {note && <AsideNote>{note}</AsideNote>}
      </Aside>
      <Body>{children}</Body>
    </SplitGrid>
  </SplitSectionRoot>
);
