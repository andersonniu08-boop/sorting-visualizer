use crate::events::SortEvent;

pub fn sort(array: &mut [u32], events: &mut Vec<SortEvent>) {
    let n = array.len();
    if n <= 1 {
        return;
    }

    for i in 1..n {
        let key = array[i];
        let mut j = i;

        while j > 0 {
            events.push(SortEvent::Compare(j - 1, i));
            if array[j - 1] <= key {
                break;
            }
            array[j] = array[j - 1];
            events.push(SortEvent::Set(j, array[j]));
            j -= 1;
        }

        array[j] = key;
        events.push(SortEvent::Set(j, key));
    }

    for k in 0..n {
        events.push(SortEvent::Sorted(k));
    }
}
