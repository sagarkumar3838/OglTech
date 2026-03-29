import React from 'react';
import { ModernForm } from './ModernForm';
import { ModernDashboardLayout } from './ModernDashboardLayout';

export const QuestionFormExample: React.FC = () => {
  const questionFormFields = [
    {
      name: 'title',
      label: 'Question Title',
      type: 'text' as const,
      placeholder: 'Enter question title...',
      required: true,
    },
    {
      name: 'difficulty',
      label: 'Difficulty Level',
      type: 'select' as const,
      required: true,
      options: [
        { value: 'easy', label: 'Easy' },
        { value: 'medium', label: 'Medium' },
        { value: 'hard', label: 'Hard' },
      ],
    },
    {
      name: 'skill',
      label: 'Skill Category',
      type: 'select' as const,
      required: true,
      options: [
        { value: 'javascript', label: 'JavaScript' },
        { value: 'react', label: 'React' },
        { value: 'python', label: 'Python' },
        { value: 'nodejs', label: 'Node.js' },
      ],
    },
    {
      name: 'points',
      label: 'Points',
      type: 'number' as const,
      placeholder: '10',
      required: true,
    },
    {
      name: 'question',
      label: 'Question Content',
      type: 'textarea' as const,
      placeholder: 'Enter the full question content...',
      required: true,
    },
    {
      name: 'explanation',
      label: 'Explanation',
      type: 'textarea' as const,
      placeholder: 'Provide explanation for the correct answer...',
    },
    {
      name: 'active',
      label: 'Active Question',
      type: 'switch' as const,
      value: true,
    },
  ];

  const handleSubmit = (data: Record<string, any>) => {
    console.log('Form submitted:', data);
    // Handle form submission here
  };

  const handleCancel = () => {
    console.log('Form cancelled');
    // Handle form cancellation here
  };

  return (
    <ModernDashboardLayout
      title="Create Question"
      subtitle="Add a new question to the question bank"
    >
      <div className="max-w-4xl mx-auto">
        <ModernForm
          title="Question Details"
          description="Fill in the details below to create a new question"
          fields={questionFormFields}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          submitText="Create Question"
          cancelText="Cancel"
        />
      </div>
    </ModernDashboardLayout>
  );
};