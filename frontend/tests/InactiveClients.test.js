import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import InactiveClients from '../src/components/InactiveClients.vue';

describe('InactiveClients (US-11)', () => {
  it('shows the number of days since the last workout', () => {
    const wrapper = mount(InactiveClients, {
      props: { clients: [{ id: 1, firstName: 'Marko', lastName: 'Novak', daysSinceLastWorkout: 12 }] },
    });
    expect(wrapper.text()).toContain('Marko Novak');
    expect(wrapper.text()).toContain('12 days since last workout');
  });

  it('shows a client who has never logged a workout', () => {
    const wrapper = mount(InactiveClients, {
      props: { clients: [{ id: 2, firstName: 'Eva', lastName: 'Kos', daysSinceLastWorkout: null }] },
    });
    expect(wrapper.text()).toContain('No workouts logged yet');
  });

  it('shows a message when all clients are active', () => {
    const wrapper = mount(InactiveClients, { props: { clients: [] } });
    expect(wrapper.text()).toBe('All your clients have logged a workout in the last 7 days.');
    expect(wrapper.find('li').exists()).toBe(false);
  });
});
