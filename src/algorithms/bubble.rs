use crate::events::SortEvent;

pub fn sort(array: &mut [u32], events: &mut Vec<SortEvent>) {
    let n = array.len();
    if n <= 1 {
        return;
    }

    for i in 0..n {
        let mut swapped = false;
        let end = n - 1 - i;

        for j in 0..end {
            events.push(SortEvent::Compare(j, j + 1));
            if array[j] > array[j + 1] {
                array.swap(j, j + 1);
                events.push(SortEvent::Swap(j, j + 1));
                swapped = true;
            }
        }

        events.push(SortEvent::Sorted(end));

        if !swapped {
            for k in (0..end).rev() {
                events.push(SortEvent::Sorted(k));
            }
            break;
        }
    }
}
