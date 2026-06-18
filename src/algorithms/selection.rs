use crate::events::SortEvent;

pub fn sort(array: &mut [u32], events: &mut Vec<SortEvent>) {
    let n = array.len();
    if n <= 1 {
        return;
    }

    for i in 0..n {
        let mut min_idx = i;

        for j in (i + 1)..n {
            events.push(SortEvent::Compare(min_idx, j));
            if array[j] < array[min_idx] {
                min_idx = j;
            }
        }

        if min_idx != i {
            array.swap(i, min_idx);
            events.push(SortEvent::Swap(i, min_idx));
        }

        events.push(SortEvent::Sorted(i));
    }
}
