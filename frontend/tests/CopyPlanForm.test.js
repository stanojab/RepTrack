import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import CopyPlanForm from '../src/components/CopyPlanForm.vue';

const clients = [
  { id: 4, firstName: 'Marko', lastName: 'Novak' },
  { id: 5, firstName: 'Eva', lastName: 'Kos' },
];

describe('CopyPlanForm (US-13)', () => {
  it('offers only the given clients of the trainer', () => {
    const wrapper = mount(CopyPlanForm, { props: { clients } });
    const options = wrapper.findAll('option').map((o) => o.text());
    expect(options).toEqual(['Choose a client', 'Marko Novak', 'Eva Kos']);
  });

  it('disables "Create copy" until a client is chosen', async () => {
    const wrapper = mount(CopyPlanForm, { props: { clients } });
    const submit = wrapper.find('button[type="submit"]');
    expect(submit.attributes('disabled')).toBeDefined();
    await wrapper.find('select').setValue(5);
    expect(submit.attributes('disabled')).toBeUndefined();
  });

  it('emits "copy" with the chosen client id', async () => {
    const wrapper = mount(CopyPlanForm, { props: { clients } });
    await wrapper.find('select').setValue(5);
    await wrapper.find('form').trigger('submit');
    expect(wrapper.emitted('copy')).toEqual([[5]]);
  });

  it('emits "cancel" when the form is closed', async () => {
    const wrapper = mount(CopyPlanForm, { props: { clients } });
    await wrapper.find('button[type="button"]').trigger('click');
    expect(wrapper.emitted('cancel')).toHaveLength(1);
  });
});
