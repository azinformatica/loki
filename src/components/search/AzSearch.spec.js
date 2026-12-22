import AzSearch from './AzSearch'
import { shallowMount, mount, createLocalVue } from '@vue/test-utils'
import Vuetify from 'vuetify'
import Vue from 'vue'
import Vuex from 'vuex'
import { mutationTypes } from '../../store'

const localVue = createLocalVue()
Vue.use(Vuetify)
localVue.use(Vuex)

describe('AzSearch', () => {
    let store, wrapper

    beforeEach(() => {
        store = new Vuex.Store({
            state: {
                loki: {
                    asideClosed: true,
                },
            },
            mutations: {
                [mutationTypes.SET_ASIDE]: jest.fn(),
            },
        })

        wrapper = shallowMount(AzSearch, {
            localVue,
            store,
            propsData: {
                filter: {},
                simpleSearchPlaceholder: 'Informe o objeto',
            },
            vuetify: new Vuetify(),
        })
    })

    it('Default Data is correct', () => {
        expect(wrapper.vm.hasAdvancedSearchItems).toBe(false)
        expect(wrapper.vm.isClosedAdvancedSearch).toBe(false)
        expect(wrapper.vm.isSimpleSearch).toBe(false)
        expect(wrapper.vm.searchTextSize).toBe(200)
    })

    it('Toggle method is called after closing window', () => {
        jest.spyOn(wrapper.vm, 'toggle')
        wrapper.vm.cancel()
        expect(wrapper.vm.toggle).toBeCalled()
    })

    it('Toggle method is OK', () => {
        const isClosed = wrapper.vm.isClosedAdvancedSearch
        jest.spyOn(wrapper.vm, 'closeAsideMenu')

        wrapper.vm.toggle()

        expect(wrapper.vm.isClosedAdvancedSearch).toBe(!isClosed)
        expect(wrapper.vm.closeAsideMenu).toBeCalled()
    })

    it('Search Button emits event', () => {
        // Full mount to render vuetify components correctly
        let wrapperFull = mount(AzSearch, {
            localVue,
            vuetify: new Vuetify(),
            propsData: {
                filter: {},
                simpleSearchPlaceholder: 'Informe o objeto',
            },
        })

        jest.spyOn(wrapperFull.vm, 'advancedSearch')
        wrapperFull.find('.ad-search').trigger('click.native')
        expect(wrapperFull.vm.advancedSearch).toBeCalled()
    })

    describe('Accessibility', () => {
        it('Does not name the search button when accessible is not set', () => {
            expect(wrapper.find('.icon-search').attributes('aria-label')).toBeUndefined()
        })

        it('Names the search button when accessible is set', async () => {
            await wrapper.setProps({ accessible: true })

            expect(wrapper.find('.icon-search').attributes('aria-label')).toBe('Pesquisar')
        })

        it('Uses the custom search button label', async () => {
            await wrapper.setProps({ accessible: true, searchButtonLabel: 'Pesquisar patrimônios' })

            expect(wrapper.find('.icon-search').attributes('aria-label')).toBe('Pesquisar patrimônios')
        })
    })
})
