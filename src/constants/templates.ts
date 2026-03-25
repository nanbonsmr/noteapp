export interface NoteTemplate {
  id: string;
  name: string;
  icon: string;
  defaultTitle: string;
  defaultContent: string;
  defaultTags: string[];
}

export const NOTE_TEMPLATES: NoteTemplate[] = [
  {
    id: 'blank',
    name: 'Blank Note',
    icon: 'FileText',
    defaultTitle: 'Untitled Note',
    defaultContent: '',
    defaultTags: []
  },
  {
    id: 'meeting',
    name: 'Meeting Notes',
    icon: 'Users',
    defaultTitle: 'Meeting: [Topic]',
    defaultContent: `## Agenda
- 

## Attendees
- 

## Discussion
- 

## Action Items
- [ ] 
- [ ] 

## Next Steps
- `,
    defaultTags: ['meeting']
  },
  {
    id: 'project',
    name: 'Project Plan',
    icon: 'Target',
    defaultTitle: 'Project: [Name]',
    defaultContent: `## Overview
A brief description of the project goals.

## Objectives
- 

## Timeline
- **Phase 1**: 
- **Phase 2**: 

## Key Milestones
- [ ] 

## Resources
- `,
    defaultTags: ['project', 'planning']
  },
  {
    id: 'journal',
    name: 'Daily Journal',
    icon: 'Book',
    defaultTitle: 'Journal: ' + new Date().toLocaleDateString(),
    defaultContent: `## How was today?
- 

## What did I accomplish?
- 

## What am I grateful for?
1. 
2. 
3. 

## Goals for tomorrow
- `,
    defaultTags: ['journal', 'personal']
  },
  {
    id: 'todo',
    name: 'To-Do List',
    icon: 'CheckSquare',
    defaultTitle: 'Tasks: ' + new Date().toLocaleDateString(),
    defaultContent: `## High Priority
- [ ] 
- [ ] 

## Medium Priority
- [ ] 
- [ ] 

## Low Priority
- [ ] 

## Notes
- `,
    defaultTags: ['todo', 'tasks']
  }
];
