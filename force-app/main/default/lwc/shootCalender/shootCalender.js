import { LightningElement, api, wire } from 'lwc';
import getShootDays from '@salesforce/apex/ShootCalendarController.getShootDays';

export default class ShootCalendar extends LightningElement {
    @api recordId;
    currentDate = new Date();
    shootDays = [];
    error;

    weekdays = [
        { name: 'Sun' }, { name: 'Mon' }, { name: 'Tue' }, { name: 'Wed' },
        { name: 'Thu' }, { name: 'Fri' }, { name: 'Sat' }
    ];

    @wire(getShootDays, { productionId: '$recordId' })
    wiredShootDays({ data, error }) {
        if (data) {
            this.shootDays = data;
            this.error = undefined;
        } else if (error) {
            this.shootDays = [];
            this.error = error.body ? error.body.message : 'Could not load shoot days';
        }
    }

    get monthLabel() {
        return this.currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });
    }

    get cells() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const cells = [];

        for (let i = 0; i < firstDay; i++) {
            cells.push({ key: 'blank' + i, label: '', events: [], css: 'cell empty' });
        }
        for (let d = 1; d <= daysInMonth; d++) {
            const iso = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
            const events = this.shootDays
                .filter((s) => s.Shoot_Date__c === iso)
                .map((s) => ({ id: s.Id, label: s.Location__c || s.Name }));
            cells.push({
                key: iso,
                label: d,
                events,
                css: events.length ? 'cell has-shoot' : 'cell'
            });
        }
        return cells;
    }

    handlePrev() {
        this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1);
    }

    handleNext() {
        this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 1);
    }
}