import { useState } from 'react';
import styled, { css } from 'styled-components';
import { projects } from '../data/projects';
import type { ProjectCategory } from '../data/projects';
import { typo } from '../styles/typography';
import { SplitSection, List } from './Section';

const Tabs = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.lg};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const Tab = styled.button<{ $active: boolean }>`
  ${typo('small')}
  color: ${({ $active, theme }) => ($active ? theme.colors.text : theme.colors.textDim)};
  transition: color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const rowStyles = css`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.lg};
  padding: ${({ theme }) => theme.spacing.md} 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const ProjectRow = styled.a`
  ${rowStyles}

  &:hover h3 {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const ProjectRowStatic = styled.div`
  ${rowStyles}
`;

/* Closed site: looks like a link row, but clicking it only says why there is nowhere to go. */
const ProjectRowClosed = styled.div`
  ${rowStyles}
  position: relative;

  &:hover h3 {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

/* The pseudo-element stretches the title button over the whole row. */
const ClosedToggle = styled.button`
  font: inherit;
  color: inherit;
  text-align: left;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
  }
`;

const ClosedNotice = styled.p`
  ${typo('small')}
  color: ${({ theme }) => theme.colors.text};
`;

const RowMain = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

const ProjectTitle = styled.h3`
  ${typo('heading')}
  color: ${({ theme }) => theme.colors.text};
  transition: color ${({ theme }) => theme.transitions.fast};
`;

const ProjectDesc = styled.p`
  ${typo('small')}
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Category = styled.span`
  ${typo('caption')}
  color: ${({ theme }) => theme.colors.textDim};
  flex-shrink: 0;

  @media (max-width: 480px) {
    display: none;
  }
`;

const catLabel: Record<ProjectCategory, string> = {
  AEL:     'AI Experience Lab',
  Own:     'Personal',
  SPARCS:  'SPARCS',
  FreakIT: 'FreakIT',
};

type FilterId = ProjectCategory | 'All' | 'Stars';

const filters: { id: FilterId; label: string }[] = [
  { id: 'Stars',   label: 'Selected' },
  { id: 'AEL',     label: 'AI Experience Lab' },
  { id: 'Own',     label: 'Personal' },
  { id: 'FreakIT', label: 'FreakIT' },
  { id: 'SPARCS',  label: 'SPARCS' },
  { id: 'All',     label: 'All' },
];

export const Projects = () => {
  const [activeFilter, setActiveFilter] = useState<FilterId>('Stars');
  const [openNotice, setOpenNotice] = useState<string | null>(null);

  const filtered =
    activeFilter === 'All'   ? projects :
    activeFilter === 'Stars' ? projects.filter((p) => p.star) :
    projects.filter((p) => p.category === activeFilter);

  return (
    <SplitSection id="projects" index="03" title="Projects">
        <Tabs>
          {filters.map((f) => (
            <Tab key={f.id} $active={activeFilter === f.id} onClick={() => setActiveFilter(f.id)}>
              {f.label}
            </Tab>
          ))}
        </Tabs>

        <List>
          {filtered.map((proj) => {
            const open = openNotice === proj.id;
            const body = (
              <>
                <RowMain>
                  <ProjectTitle>
                    {proj.closed ? (
                      <ClosedToggle
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenNotice(open ? null : proj.id)}
                      >
                        {proj.title}
                      </ClosedToggle>
                    ) : (
                      proj.title
                    )}
                  </ProjectTitle>
                  <ProjectDesc>{proj.description}</ProjectDesc>
                  {proj.closed && (
                    <div role="status">
                      {open && <ClosedNotice>This site was closed when the research ended.</ClosedNotice>}
                    </div>
                  )}
                </RowMain>
                <Category>{catLabel[proj.category]}</Category>
              </>
            );

            if (proj.closed) return <ProjectRowClosed key={proj.id}>{body}</ProjectRowClosed>;

            return proj.link ? (
              <ProjectRow key={proj.id} href={proj.link} target="_blank" rel="noopener noreferrer">
                {body}
              </ProjectRow>
            ) : (
              <ProjectRowStatic key={proj.id}>{body}</ProjectRowStatic>
            );
          })}
        </List>
    </SplitSection>
  );
};
